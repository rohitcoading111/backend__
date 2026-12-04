import {
  EncodedFileOutput,
  S3Upload,
} from "livekit-server-sdk";

import egressClient from "../config/egress.config.js";
import config from "../config/config.js";

export const startRoomRecording = async (roomId, sessionId) => {
  const apiBaseUrl = config.API_BASE_URL?.trim().replace(/\/+$/, "");
  const webhookUrl =
    config.LIVEKIT_WEBHOOK_URL?.trim() ||
    (apiBaseUrl
      ? `${apiBaseUrl}/live-recordings/webhook/egress`
      : null);

  if (!webhookUrl) {
    throw new Error(
      "Set LIVEKIT_WEBHOOK_URL or API_BASE_URL for recording completion callbacks",
    );
  }

  try {
    new URL(webhookUrl);
  } catch {
    throw new Error("The LiveKit recording webhook URL must be an absolute URL");
  }

  const fileOutput = new EncodedFileOutput({
    filepath: `learnhub/recordings/${sessionId}/recording.mp4`,
    output: {
      case: "s3",
      value: new S3Upload({
        accessKey: config.AWS_ACCESS_KEY_ID,
        secret: config.AWS_SECRET_ACCESS_KEY,
        region: config.AWS_REGION,
        bucket: config.AWS_S3_BUCKET,
      }),
    },
  });

  console.info("[LiveKit Egress] Starting room recording", {
    roomId,
    webhookUrl,
  });

  const egressInfo = await egressClient.startRoomCompositeEgress(
    roomId,
    { file: fileOutput },
    {
      webhooks: [
        {
          url: webhookUrl,
          signingKey: config.LIVEKIT_API_KEY,
        },
      ],
    },
  );

  console.info("[LiveKit Egress] Room recording started", {
    roomId,
    egressId: egressInfo.egressId,
    status: egressInfo.status,
  });

  return egressInfo;
};

export const stopRoomRecording = async (egressId) => {
  const egressInfo = await egressClient.stopEgress(egressId);

  console.info("[LiveKit Egress] Room recording stop requested", {
    egressId,
    status: egressInfo.status,
  });

  return egressInfo;
};