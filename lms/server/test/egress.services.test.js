import assert from "node:assert/strict";
import { test } from "node:test";

process.env.LIVEKIT_URL = "wss://livekit.example.test";
process.env.LIVEKIT_API_KEY = "test-api-key";
process.env.LIVEKIT_API_SECRET = "test-api-secret";
process.env.AWS_ACCESS_KEY_ID = "test-access-key";
process.env.AWS_SECRET_ACCESS_KEY = "test-secret-key";
process.env.AWS_REGION = "us-east-1";
process.env.AWS_S3_BUCKET = "test-recordings";
process.env.LIVEKIT_WEBHOOK_URL =
  "https://tunnel.example.test/api/live-recordings/webhook/egress";

const { default: egressClient } = await import(
  "../src/config/egress.config.js"
);
const { startRoomRecording } = await import(
  "../src/services/egress.services.js"
);

test("passes the completion webhook in the Egress options argument", async () => {
  const originalStart = egressClient.startRoomCompositeEgress;
  let requestArguments;

  egressClient.startRoomCompositeEgress = async (...args) => {
    requestArguments = args;
    return { egressId: "EG_test", status: 0 };
  };

  try {
    await startRoomRecording("room-test", "session-test");
  } finally {
    egressClient.startRoomCompositeEgress = originalStart;
  }

  assert.equal(requestArguments.length, 3);
  assert.ok(requestArguments[1].file);
  assert.equal(requestArguments[1].webhooks, undefined);
  assert.deepEqual(requestArguments[2], {
    webhooks: [
      {
        url: "https://tunnel.example.test/api/live-recordings/webhook/egress",
        signingKey: "test-api-key",
      },
    ],
  });
});
