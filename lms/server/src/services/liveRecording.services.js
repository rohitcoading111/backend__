import LiveRecording from "../models/liveRecording.models.js";
import LiveSession from "../models/liveSession.models.js";
import config from "../config/config.js";
import { EgressStatus } from "livekit-server-sdk";
import { createLectureFromRecording } from "./lecture.services.js";
import { startRoomRecording,stopRoomRecording } from "./egress.services.js";
import Lecture from "../models/lecture.models.js";

const getS3ObjectKey = (fileResult) => {
  const location = fileResult.location || fileResult.filename;
  if (!location) throw new Error("S3 file location not found");

  const bucket = config.AWS_S3_BUCKET;

  // Agar normal filename hai (URL nahi hai)
  if (!location.startsWith("s3://") && !location.startsWith("http")) {
    return decodeURIComponent(location.replace(/^\/+/, ""));
  }

  // URL ko parse karein
  const url = new URL(location);
  const isValidBucket =
    url.hostname === bucket ||
    url.hostname.startsWith(`${bucket}.s3`) ||
    location.includes(`/${bucket}/`);

  if (!isValidBucket) {
    throw new Error("Unexpected S3 bucket or location");
  }

  // Path se bucket ka naam aur shuruati '/' hata kar clean key return karein
  const cleanKey = url.pathname
    .replace(`/${bucket}/`, "/")
    .replace(/^\/+/, "");

  return decodeURIComponent(cleanKey);
};

export const completeRecordingFromEgress = async (egressInfo) => {
  const { egressId, roomId, status, fileResults, error } = egressInfo;

  // 1. Find recording
  const query = [];

  if (egressId) query.push({ egressId });
  if (roomId) query.push({ roomId });

  if (!query.length) {
    throw new Error("Egress ID or Room ID is required");
  }

  console.log("🔍 Finding recording...");

  const recording = await LiveRecording.findOne({
    $or: query,
  });

  if (!recording) {
    throw new Error("Recording not found");
  }

  // 2. Prevent duplicate processing
  if (recording.status === "COMPLETED") {
    return recording;
  }

  console.log("✅ Recording Found:", recording._id);
console.log("Current Status:", recording.status);
console.log("Egress Status:", status);
  // 3. Check Egress status
  if (status !== EgressStatus.EGRESS_COMPLETE) {
    recording.status = "FAILED";
    recording.failureReason = error || "Recording failed";

    return await recording.save();
  }

  // 4. Get S3 file information
  const file = fileResults?.find(
    (item) => item.location || item.filename
  );

  if (!file) {
    throw new Error("Recording file not found");
  }

  const storageKey = getS3ObjectKey(file);

  console.log("📦 S3 File Result:", file);
console.log("S3 Storage Key:", storageKey);
  // 5. Check if lecture already exists
  let lecture = await Lecture.findOne({
    "video.fileId": storageKey,
  });

  // 6. Create lecture if it doesn't exist
  if (!lecture) {
    lecture = await createLectureFromRecording({
      moduleId: recording.module,
      title: recording.title,
      storageKey,
    });
  }
  console.log("✅ Lecture Created:", lecture._id);

  // 7. Update recording
  recording.egressId = egressId || recording.egressId;
  recording.storageKey = storageKey;
  recording.duration = Number(file.duration) / 1e9;
  recording.fileSize = Number(file.size);
  recording.status = "COMPLETED";
  recording.completedAt = new Date();
  recording.failureReason = null;

  return await recording.save();

  console.log("✅ LiveRecording Saved:", recording.status);
};


export const startRecordingForSession = async (
  sessionId,
  instructorId
) => {
  // 1. Find live session
  const liveSession = await LiveSession.findById(sessionId);

  if (!liveSession) {
    throw new Error("Live session not found");
  }

  // 2. Verify instructor ownership
  if (liveSession.instructor.toString() !== instructorId.toString()) {
    throw new Error("You are not authorized to record this session");
  }

  // 3. Check session status
  if (liveSession.status !== "LIVE") {
    throw new Error("Live session is not active");
  }
  if(!liveSession.recordingEnabled){
    throw new Error("Recording is not enabled for this session");
  }

  // 4. Check existing recording
  let recording = await LiveRecording.findOne({
    liveSession: sessionId,
  });

if (recording?.status === "RECORDING") {
  return recording;
}

if (
  recording &&
  ["PROCESSING", "COMPLETED"].includes(recording.status)
) {
  throw new Error("Recording has already been stopped");
}

  // 5. Create recording document if it doesn't exist
  if (!recording) {
    recording = await LiveRecording.create({
      liveSession: liveSession._id,
      course: liveSession.course,
      module: liveSession.module,
      title: liveSession.title,
      instructor: liveSession.instructor,
      roomId: liveSession.roomId,
      status: "NOT_STARTED",
    });
  }

  try {
    // 6. Start LiveKit Egress
    const egressInfo = await startRoomRecording(
      liveSession.roomId,
      liveSession._id.toString()
    );

    // 7. Save Egress information
    recording.egressId = egressInfo.egressId;
    recording.status = "RECORDING";
    recording.startedAt = new Date();
    recording.failureReason = null;

    await recording.save();

    return recording;
  } catch (error) {
    // 8. Mark recording as failed
    recording.status = "FAILED";
    recording.failureReason = error.message;

    await recording.save();

    throw error;
  }
};

export const stopRecordingForSession = async (
  sessionId,
  instructorId
) => {
  const recording = await LiveRecording.findOne({
    liveSession: sessionId,
  });

  if (!recording) {
    return null; // No recording found, nothing to stop
  }

  if (recording.instructor.toString() !== instructorId.toString()) {
    throw new Error("You are not authorized to stop this recording");
  }

  if (recording.status === "PROCESSING") {
    return recording;
  }

  if (recording.status !== "RECORDING") {
  console.log(
    `Recording is not active. Current status: ${recording.status}`
  );

  return recording;
}

  await stopRoomRecording(recording.egressId);

  recording.status = "PROCESSING";
  recording.stoppedAt = new Date();

  await recording.save();

  return recording;
};