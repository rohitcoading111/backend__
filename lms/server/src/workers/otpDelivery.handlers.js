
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

const isCurrentRequest = (pending, requestedAt) => {
  if (!pending || pending.expiresAt <= new Date()) {
    return false;
  }

  const requestedAtMs = Date.parse(requestedAt);

  return (
    Number.isFinite(requestedAtMs) &&
    pending.lastOtpSentAt?.getTime() === requestedAtMs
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
  const { email, otp, purpose, pendingId, requestedAt } = job.data;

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
  const { mobile, purpose, pendingId, requestedAt } = job.data;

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
    console.info(`Skipping stale mobile OTP job: ${job.id}`);
    return;
  }

  await sendMobileOTP(mobile);
};
