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

const createLoginUserData = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  mobile: user.mobile,
  role: user.role,
  adminType: user.adminType || null,
  adminStatus: user.adminStatus || null,
  organizationId: user.organizationId || null,
  hiredBy: user.hiredBy || null,
  instructorCode: user.instructorCode || null,
  employmentStatus: user.employmentStatus || null,
  accountType: user.accountType,
  isVerified: user.isVerified,
  mobileVerified: user.mobileVerified,
});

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

  if (!pendingLogin) {
    pendingLogin = new PendingLogin({
      userId: user._id,
      email: user.email,
      otpHash: hashOtp(otp),
      otpAttempts: 0,
      expiresAt: new Date(now.getTime() + OTP_TTL_MS),
      otpWindowStartedAt: now,
      otpSendCount: 1,
      lastOtpSentAt: now,
    });
  } else {
    updateOtpSendState(pendingLogin, now);
    pendingLogin.email = user.email;
    pendingLogin.otpHash = hashOtp(otp);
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

  if (
    !compareOtpHashes(hashOtp(normalizedCode), pendingLogin.otpHash)
  ) {
    pendingLogin.otpAttempts += 1;
    await pendingLogin.save();
    throw new Error("INVALID_LOGIN_OTP");
  }

  const user = await userModel.findById(pendingLogin.userId);

  if (
    !user ||
    user.email?.toLowerCase() !== normalizedEmail
  ) {
    await PendingLogin.deleteOne({ _id: pendingLogin._id });
    throw new Error("LOGIN_SESSION_NOT_FOUND");
  }

  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);

  user.refreshToken = refreshToken;
  await user.save();

  await sendLoginNotification({
    email: user.email,
    name: user.name,
    loginMethod: "EMAIL OTP",
  });

  await PendingLogin.deleteOne({ _id: pendingLogin._id });

  return {
    accessToken,
    refreshToken,
    user: createLoginUserData(user),
  };
};

