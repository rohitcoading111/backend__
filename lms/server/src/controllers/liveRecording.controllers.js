import { startRecordingForSession } from "../services/liveRecording.services.js";

export const startRecordingController = async (req, res, next) => {
  try {
    const { sessionId } = req.params;

    const instructorId = req.user._id;

    const recording = await startRecordingForSession(
      sessionId,
      instructorId
    );

    return res.status(200).json({
      success: true,
      message: "Recording started successfully",
      recording,
    });
  } catch (error) {
    next(error);
  }
};