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
  console.log("📩 LiveKit Webhook Received");

  if (!Buffer.isBuffer(req.body)) {
    console.log("❌ Webhook body is not Buffer");
    return res.sendStatus(400);
  }

  let event;

  try {
    event = await webhookReceiver.receive(
      req.body.toString("utf8"),
      req.get("Authorization")
    );

    console.log("✅ Webhook Verified");
    console.log("Event:", event.event);
  } catch (error) {
    console.error("❌ Webhook Verification Failed:", error);
    return res.sendStatus(401);
  }

  if (event.event !== "egress_ended" || !event.egressInfo) {
    console.log("ℹ️ Ignoring event:", event.event);
    return res.sendStatus(200);
  }

  console.log("🎥 Egress Ended");
  console.log("Egress Info:", {
    egressId: event.egressInfo.egressId,
    roomId: event.egressInfo.roomId,
    status: event.egressInfo.status,
    error: event.egressInfo.error,
    fileResults: event.egressInfo.fileResults?.map((file) => ({
      filename: file.filename,
      location: file.location,
    })),
  });

  try {
    await completeRecordingFromEgress(event.egressInfo);

    console.log("✅ Recording Processing Completed");

    return res.sendStatus(200);
  } catch (error) {
    console.error("❌ Recording Processing Failed:", error);
    return res.sendStatus(500);
  }
};