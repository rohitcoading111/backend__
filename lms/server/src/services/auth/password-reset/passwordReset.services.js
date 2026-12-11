import crypto from "node:crypto";
import bcrypt from "bcryptjs";

import userModel from "../../../models/user.models.js";
import PasswordReset from "../../../models/passwordReset.models.js";
import {
  generateEmailOtp,
  sendEmailOtp,
} from "../otp/emailOtp.services.js";
import {
  sendMobileOtp,
  verifyMobileOtp,
} from "../otp/mobileOtp.services.js";
import {
  assertOtpCanBeSent,
  compareOtpHashes,
  hashOtp,
  updateOtpSendState,
} from "../otp/otp.helpers.js";
import {
  MAX_OTP_ATTEMPTS,
  OTP_TTL_MS,
} from "../otp/otp.constants.js";
import {
  sendPasswordResetNotification,
} from "../notifications/passwordResetNotification.services.js";

const RESET_TOKEN_TTL_MS = 5 * 60 * 1000;

const genericResponse = {
  message:
    "If an account exists, a password reset OTP will be sent.",
};

const getIdentifierType = (identifier) =>
  identifier.includes("@") ? "email" : "mobile";

export const startPasswordReset = async ({ identifier }) => {
  const normalizedIdentifier = identifier?.trim();

  if (!normalizedIdentifier) {
    throw new Error("Email or mobile number is required");
  }

  const identifierType = getIdentifierType(normalizedIdentifier);
  const user = await userModel.findOne(
    identifierType === "email"
      ? { email: normalizedIdentifier.toLowerCase() }
      : { mobile: normalizedIdentifier }
  );

  if (!user) {
    return genericResponse;
  }

  const now = new Date();
  let resetRecord = await PasswordReset.findOne({
    userId: user._id,
  });

  if (resetRecord && resetRecord.expiresAt <= now) {
    await PasswordReset.deleteOne({ _id: resetRecord._id });
    resetRecord = null;
  }

  assertOtpCanBeSent(resetRecord, now);

  let otpHash;

  if (identifierType === "email") {
    if (!user.email) return genericResponse;

    const otp = generateEmailOtp();
    otpHash = hashOtp(otp);
    await sendEmailOtp(user.email, otp);
  } else {
    if (!user.mobile) return genericResponse;

    await sendMobileOtp(user.mobile);
  }

  if (!resetRecord) {
    resetRecord = new PasswordReset({
      userId: user._id,
      email:
        identifierType === "email" ? user.email : undefined,
      mobile:
        identifierType === "mobile" ? user.mobile : undefined,
      otpHash,
      otpAttempts: 0,
      expiresAt: new Date(now.getTime() + OTP_TTL_MS),
      otpWindowStartedAt: now,
      otpSendCount: 1,
      lastOtpSentAt: now,
    });
  } else {
    updateOtpSendState(resetRecord, now);
    resetRecord.email =
      identifierType === "email" ? user.email : undefined;
    resetRecord.mobile =
      identifierType === "mobile" ? user.mobile : undefined;
    resetRecord.otpHash = otpHash;
    resetRecord.otpAttempts = 0;
    resetRecord.verifiedAt = null;
    resetRecord.expiresAt = new Date(now.getTime() + OTP_TTL_MS);
  }

  await resetRecord.save();
  return genericResponse;
};

export const verifyPasswordResetOTP = async ({
  identifier,
  code,
}) => {
  const normalizedIdentifier = identifier?.trim();
  const normalizedCode = String(code ?? "").trim();

  if (
    !normalizedIdentifier ||
    !/^\d{6}$/.test(normalizedCode)
  ) {
    throw new Error("INVALID_RESET_OTP");
  }

  const identifierType = getIdentifierType(normalizedIdentifier);
  const resetRecord = await PasswordReset.findOne(
    identifierType === "email"
      ? { email: normalizedIdentifier.toLowerCase() }
      : { mobile: normalizedIdentifier }
  ).select("+otpHash");

  if (!resetRecord) {
    throw new Error("RESET_SESSION_NOT_FOUND");
  }

  if (resetRecord.expiresAt <= new Date()) {
    await PasswordReset.deleteOne({ _id: resetRecord._id });
    throw new Error("RESET_SESSION_EXPIRED");
  }

  if (resetRecord.otpAttempts >= MAX_OTP_ATTEMPTS) {
    await PasswordReset.deleteOne({ _id: resetRecord._id });
    throw new Error("RESET_OTP_ATTEMPTS_EXCEEDED");
  }

  let isOTPValid = false;

  if (identifierType === "email") {
    const submittedHash = hashOtp(normalizedCode);
    isOTPValid =
      Boolean(resetRecord.otpHash) &&
      compareOtpHashes(submittedHash, resetRecord.otpHash);
  } else {
    const user = await userModel.findById(resetRecord.userId);

    if (user?.mobile === normalizedIdentifier) {
      isOTPValid = await verifyMobileOtp(
        normalizedIdentifier,
        normalizedCode
      );
    }
  }

  if (!isOTPValid) {
    resetRecord.otpAttempts += 1;
    await resetRecord.save();
    throw new Error("INVALID_RESET_OTP");
  }

  resetRecord.verifiedAt = new Date();
  resetRecord.otpHash = undefined;

  const resetToken = crypto.randomBytes(32).toString("hex");
  resetRecord.resetTokenHash = hashOtp(resetToken);
  resetRecord.resetTokenExpiresAt = new Date(
    Date.now() + RESET_TOKEN_TTL_MS
  );

  await resetRecord.save();
  return { resetToken };
};

export const resetPassword = async ({
  resetToken,
  newPassword,
  confirmPassword,
}) => {
  if (!resetToken || !newPassword || !confirmPassword) {
    throw new Error("INVALID_NEW_PASSWORD");
  }

  if (newPassword !== confirmPassword) {
    throw new Error("PASSWORD_MISMATCH");
  }

  if (newPassword.length < 8) {
    throw new Error("INVALID_NEW_PASSWORD");
  }

  const resetTokenHash = hashOtp(resetToken);
  const resetRecord = await PasswordReset.findOne({
    resetTokenHash,
    verifiedAt: { $ne: null },
    resetTokenExpiresAt: { $gt: new Date() },
    expiresAt: { $gt: new Date() },
  }).select("+resetTokenHash");

  if (!resetRecord) {
    throw new Error("INVALID_RESET_TOKEN");
  }

  const user = await userModel
    .findById(resetRecord.userId)
    .select("+password +refreshToken");

  if (!user) {
    throw new Error("INVALID_RESET_TOKEN");
  }

  user.password = await bcrypt.hash(newPassword, 10);
  user.refreshToken = null;
  await user.save();

  await PasswordReset.deleteOne({ _id: resetRecord._id });
  await sendPasswordResetNotification(user.email);

  return {
    message: "Password reset successfully",
  };
};
