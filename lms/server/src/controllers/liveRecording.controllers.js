import {
  completeRecordingFromEgress,
  startRecordingForSession,
} from "../services/liveRecording.services.js";
import { WebhookReceiver } from "livekit-server-sdk";
import config from "../config/config.js";

const webhookReceiver = new WebhookReceiver(
  config.LIVEKIT_API_KEY,
  config.LIVEKIT_API_SECRET
);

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

export const egressWebhookController = async (req, res) => {
  if (!Buffer.isBuffer(req.body)) {
    return res.status(400).json({
      success: false,
      message: "LiveKit webhook body must be received as raw data",
    });
  }

  let event;
  try {
    event = await webhookReceiver.receive(
      req.body.toString("utf8"),
      req.get("Authorization")
    );
  } catch (error) {
    console.error("LiveKit webhook verification failed:", error);
    return res.status(401).json({
      success: false,
      message: "Invalid LiveKit webhook",
    });
  }

  if (event.event !== "egress_ended" || !event.egressInfo) {
    return res.status(200).json({ success: true });
  }

  try {
    await completeRecordingFromEgress(event.egressInfo);
    return res.status(200).json({ success: true });
  } catch (error) {
    console.error("LiveKit Egress completion handling failed:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to save LiveKit recording metadata",
    });
  }
};