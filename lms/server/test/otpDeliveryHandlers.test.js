import assert from "node:assert/strict";
import crypto from "node:crypto";
import { test } from "node:test";

import {
  createEmailOtpHandler,
  createMobileOtpHandler,
} from "../src/workers/otpDelivery.handlers.js";

const requestedAt = new Date(Date.now() - 1000).toISOString();
const futureExpiry = new Date(Date.now() + 10 * 60 * 1000);

test("email OTP handler sends only for the current pending request", async () => {
  const otp = "123456";
  const otpHash = crypto
    .createHash("sha256")
    .update(otp)
    .digest("hex");
  const sent = [];

  const handler = createEmailOtpHandler({
    sendEmailOTP: async (...args) => sent.push(args),
    findPending: async () => ({
      expiresAt: futureExpiry,
      lastOtpSentAt: new Date(requestedAt),
      otpHash,
    }),
  });

  await handler({
    id: "email-job",
    data: {
      email: "user@example.com",
      otp,
      purpose: "email-login",
      pendingId: "pending-id",
      requestedAt,
    },
  });

  assert.deepEqual(sent, [["user@example.com", otp]]);
});

test("email OTP handler skips stale or expired queued requests", async () => {
  let sendCount = 0;
  const handler = createEmailOtpHandler({
    sendEmailOTP: async () => {
      sendCount += 1;
    },
    findPending: async () => ({
      expiresAt: futureExpiry,
      lastOtpSentAt: new Date(Date.now() - 2000),
      otpHash: crypto
        .createHash("sha256")
        .update("123456")
        .digest("hex"),
    }),
  });

  await handler({
    id: "stale-email-job",
    data: {
      email: "user@example.com",
      otp: "123456",
      purpose: "email-login",
      pendingId: "pending-id",
      requestedAt,
    },
  });

  assert.equal(sendCount, 0);
});

test("mobile OTP handler sends only while the pending request is current", async () => {
  const sent = [];
  const handler = createMobileOtpHandler({
    sendMobileOTP: async (mobile) => sent.push(mobile),
    findPending: async () => ({
      expiresAt: futureExpiry,
      lastOtpSentAt: new Date(requestedAt),
    }),
  });

  await handler({
    id: "mobile-job",
    data: {
      mobile: "+919876543210",
      purpose: "mobile-registration",
      pendingId: "pending-id",
      requestedAt,
    },
  });

  assert.deepEqual(sent, ["+919876543210"]);
});
