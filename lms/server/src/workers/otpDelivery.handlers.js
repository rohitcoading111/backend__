import {
  compareOtpHashes,
  hashOtp,
} from "../services/auth/otp/otp.helpers.js";

const EMAIL_PURPOSES = new Set([
  "email-login",
  "email-registration",
]);

const MOBILE_PURPOSES = new Set([
  "mobile-login",
  "mobile-registration",
]);

const isCurrentRequest = (pending, requestedAt, toleranceMs = 2000) => {
  if (!pending || pending.expiresAt <= new Date()) {
    return false;
  }

  const requestedAtMs = Date.parse(requestedAt);
  const lastSentMs = pending.lastOtpSentAt
    ? new Date(pending.lastOtpSentAt).getTime()
    : NaN;

  return (
    Number.isFinite(requestedAtMs) &&
    Number.isFinite(lastSentMs) &&
    Math.abs(lastSentMs - requestedAtMs) <= toleranceMs
  );
};

const getEmailOtpHash = (purpose, pending) =>
  purpose === "email-login"
    ? pending.otpHash
    : pending.emailOtpHash;

export const createEmailOtpHandler = ({
  sendEmailOTP,
  findPending,
}) => async (job) => {
  const { email, otp, purpose, pendingId, requestedAt } = job.data || {};

  if (
    !email ||
    !/^\d{6}$/.test(String(otp ?? "")) ||
    !EMAIL_PURPOSES.has(purpose) ||
    !pendingId ||
    !requestedAt
  ) {
    throw new Error("INVALID_EMAIL_OTP_JOB");
  }

  const pending = await findPending(purpose, pendingId);

  if (!isCurrentRequest(pending, requestedAt)) {
    console.info(`Skipping stale email OTP job: ${job.id}`);
    return;
  }

  const submittedHash = hashOtp(otp);

  if (
    !compareOtpHashes(submittedHash, getEmailOtpHash(purpose, pending))
  ) {
    console.info(`Skipping mismatched email OTP job: ${job.id}`);
    return;
  }

  await sendEmailOTP(email, String(otp));
};

export const createMobileOtpHandler = ({
  sendMobileOTP,
  findPending,
}) => async (job) => {
  const { mobile, purpose, pendingId, requestedAt } = job.data || {};

  if (
    !mobile ||
    !MOBILE_PURPOSES.has(purpose) ||
    !pendingId ||
    !requestedAt
  ) {
    throw new Error("INVALID_MOBILE_OTP_JOB");
  }

  const pending = await findPending(purpose, pendingId);

  if (!isCurrentRequest(pending, requestedAt)) {
    console.info(`Skipping stale mobile OTP job: ${job.id}`, {
      mobile,
      purpose,
      pendingId,
    });
    return;
  }

  await sendMobileOTP(mobile);
};