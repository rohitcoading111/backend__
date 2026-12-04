import { startRecordingForSession } from "../services/liveRecording.services.js";

export const startRecordingController = async (req, res, next) => {
  try {
    const { sessionId } = req.params;
    const instructorId = req.user.id;

    const recording = await startRecordingForSession(
      sessionId,
      instructorId
    );

    return res.status(200).json({
      success: true,
      message: recording
        ? "Recording started successfully"
        : "Recording is disabled for this session",
      recording,
    });
  } catch (error) {
    next(error);
  }
};