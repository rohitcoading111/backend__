import PendingLogin from "../../../models/pendingLogin.models.js";
import userModel from "../../../models/user.models.js";
import {
  generateAccessToken,
  generateRefreshToken,
} from "../../../utils/auth.utils.js";
import { sendLoginNotification } from "../../loginNotification.services.js";
import {
  EMAIL_OTP_PURPOSES,
  generateEmailOtp,
  queueEmailOtp,
} from "../otp/emailOtp.services.js";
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

export const startEmailLoginOTP = async (user) => {
  const now = new Date();
  let pendingLogin = await PendingLogin.findOne({
    userId: user._id,
  });

  if (pendingLogin && pendingLogin.expiresAt <= now) {
    await PendingLogin.deleteOne({ _id: pendingLogin._id });
    pendingLogin = null;
  }

  assertOtpCanBeSent(pendingLogin, now);

  const otp = generateEmailOtp();
  const otpHash = hashOtp(otp);

  if (!pendingLogin) {
    pendingLogin = new PendingLogin({
      userId: user._id,
      email: user.email,
      otpHash,
      otpAttempts: 0,
      expiresAt: new Date(now.getTime() + OTP_TTL_MS),
      otpWindowStartedAt: now,
      otpSendCount: 1,
      lastOtpSentAt: now,
    });
  } else {
    updateOtpSendState(pendingLogin, now);
    pendingLogin.email = user.email;
    pendingLogin.otpHash = otpHash;
    pendingLogin.otpAttempts = 0;
    pendingLogin.expiresAt = new Date(now.getTime() + OTP_TTL_MS);
  }

  await pendingLogin.save();

  await queueEmailOtp({
    email: user.email,
    otp,
    purpose: EMAIL_OTP_PURPOSES.LOGIN,
    pendingId: pendingLogin._id.toString(),
    requestedAt: now,
  });

  return {
    message: "Password verified. Email OTP sent.",
    email: user.email,
    otpRequired: true,
  };
};

export const verifyEmailLoginOTP = async ({ email, code }) => {
  const normalizedEmail = email?.trim().toLowerCase();
  const normalizedCode = String(code ?? "").trim();

  if (!normalizedEmail || !/^\d{6}$/.test(normalizedCode)) {
    throw new Error("Email and a valid 6-digit OTP are required");
  }

  const pendingLogin = await PendingLogin.findOne({
    email: normalizedEmail,
  }).select("+otpHash");

  if (!pendingLogin) {
    throw new Error("LOGIN_SESSION_NOT_FOUND");
  }

  if (pendingLogin.expiresAt <= new Date()) {
    await PendingLogin.deleteOne({ _id: pendingLogin._id });
    throw new Error("LOGIN_SESSION_EXPIRED");
  }

  if (!pendingLogin.otpHash) {
    throw new Error("INVALID_LOGIN_OTP");
  }

  if (pendingLogin.otpAttempts >= MAX_OTP_ATTEMPTS) {
    await PendingLogin.deleteOne({ _id: pendingLogin._id });
    throw new Error("OTP_ATTEMPTS_EXCEEDED");
  }

  const submittedHash = hashOtp(normalizedCode);
  const isOTPValid = compareOtpHashes(
    submittedHash,
    pendingLogin.otpHash
  );

  if (!isOTPValid) {
    pendingLogin.otpAttempts += 1;
    await pendingLogin.save();
    throw new Error("INVALID_LOGIN_OTP");
  }

  const existingUser = await userModel.findById(pendingLogin.userId);

  if (
    !existingUser ||
    existingUser.email?.toLowerCase() !== normalizedEmail
  ) {
    await PendingLogin.deleteOne({ _id: pendingLogin._id });
    throw new Error("LOGIN_SESSION_NOT_FOUND");
  }

  const accessToken = generateAccessToken(existingUser);
  const refreshToken = generateRefreshToken(existingUser);

  existingUser.refreshToken = refreshToken;
  await existingUser.save();

  await sendLoginNotification({
    email: existingUser.email,
    name: existingUser.name,
    loginMethod: "EMAIL OTP",
  });

  await PendingLogin.deleteOne({ _id: pendingLogin._id });

  return {
    accessToken,
    refreshToken,
    user: {
      id: existingUser._id,
      name: existingUser.name,
      email: existingUser.email,
      mobile: existingUser.mobile,
      role: existingUser.role,
      adminType: existingUser.adminType || null,
      adminStatus: existingUser.adminStatus || null,
      organizationId: existingUser.organizationId || null,
      hiredBy: existingUser.hiredBy || null,
      instructorCode: existingUser.instructorCode || null,
      employmentStatus: existingUser.employmentStatus || null,
      accountType: existingUser.accountType,
      isVerified: existingUser.isVerified,
      mobileVerified: existingUser.mobileVerified,
    },
  };
};
