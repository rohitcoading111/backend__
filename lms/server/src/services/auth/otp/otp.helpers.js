import crypto from "node:crypto";

import {
  MAX_OTP_SENDS_PER_WINDOW,
  OTP_RESEND_COOLDOWN_MS,
  OTP_SEND_WINDOW_MS,
} from "./otp.constants.js";

export const hashOtp = (otp) =>
  crypto.createHash("sha256").update(String(otp)).digest("hex");

export const compareOtpHashes = (submittedHash, storedHash) =>
  /^[a-f0-9]{64}$/i.test(storedHash) &&
  crypto.timingSafeEqual(
    Buffer.from(submittedHash, "hex"),
    Buffer.from(storedHash, "hex")
  );

export const assertOtpCanBeSent = (record, now) => {
  if (!record) return;

  const lastSentAt = record.lastOtpSentAt?.getTime() ?? 0;

  if (now.getTime() - lastSentAt < OTP_RESEND_COOLDOWN_MS) {
    throw new Error("OTP_COOLDOWN");
  }

  const windowStartedAt =
    record.otpWindowStartedAt?.getTime() ?? 0;
  const windowExpired =
    now.getTime() - windowStartedAt >= OTP_SEND_WINDOW_MS;

  if (
    !windowExpired &&
    record.otpSendCount >= MAX_OTP_SENDS_PER_WINDOW
  ) {
    throw new Error("OTP_RATE_LIMIT");
  }
};

export const updateOtpSendState = (record, now) => {
  const windowStartedAt =
    record.otpWindowStartedAt?.getTime() ?? 0;
  const windowExpired =
    now.getTime() - windowStartedAt >= OTP_SEND_WINDOW_MS;

  if (windowExpired) {
    record.otpWindowStartedAt = now;
    record.otpSendCount = 1;
  } else {
    record.otpSendCount += 1;
  }

  record.lastOtpSentAt = now;
};
