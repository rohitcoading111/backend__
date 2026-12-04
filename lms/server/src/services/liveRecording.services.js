import LiveRecording from "../models/liveRecording.models.js";
import LiveSession from "../models/liveSession.models.js";

import { startRoomRecording,stopRoomRecording } from "./egress.services.js";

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