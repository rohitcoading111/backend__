import {
  EncodedFileOutput,
  S3Upload,
} from "livekit-server-sdk";

import egressClient from "../config/egress.config.js";
import config from "../config/config.js";

export const startRoomRecording = async (roomId, sessionId) => {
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

  return await egressClient.startRoomCompositeEgress(roomId, {
    file: fileOutput,
  });
};

export const stopRoomRecording = async (egressId) => {
  return await egressClient.stopEgress(egressId);
};