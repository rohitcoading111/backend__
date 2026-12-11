import PendingLogin from "../../../models/pendingLogin.models.js";
import userModel from "../../../models/user.models.js";
import {
  generateAccessToken,
  generateRefreshToken,
} from "../../../utils/auth.utils.js";
import { sendMobileLoginNotification } from "../../loginNotification.services.js";
import {
  MOBILE_OTP_PURPOSES,
  queueMobileOtp,
  verifyMobileOtp,
} from "../otp/mobileOtp.services.js";
import { assertOtpCanBeSent, updateOtpSendState } from "../otp/otp.helpers.js";
import { OTP_TTL_MS } from "../otp/otp.constants.js";

export const startLoginOTP = async (user) => {
  const now = new Date();
  let pendingLogin = await PendingLogin.findOne({
    userId: user._id,
  });

  if (pendingLogin && pendingLogin.expiresAt <= now) {
    await PendingLogin.deleteOne({ _id: pendingLogin._id });
    pendingLogin = null;
  }

  assertOtpCanBeSent(pendingLogin, now);

  if (!pendingLogin) {
    pendingLogin = new PendingLogin({
      userId: user._id,
      mobile: user.mobile,
      expiresAt: new Date(now.getTime() + OTP_TTL_MS),
      otpWindowStartedAt: now,
      otpSendCount: 1,
      lastOtpSentAt: now,
    });
  } else {
    updateOtpSendState(pendingLogin, now);
    pendingLogin.mobile = user.mobile;
    pendingLogin.expiresAt = new Date(now.getTime() + OTP_TTL_MS);
  }

  await pendingLogin.save();

  try {
    await queueMobileOtp({
      mobile: user.mobile,
      purpose: MOBILE_OTP_PURPOSES.LOGIN,
      pendingId: pendingLogin._id.toString(),
      requestedAt: now,
    });
  } catch (error) {
    await PendingLogin.deleteOne({ _id: pendingLogin._id });

    const deliveryError = new Error("MOBILE_OTP_SEND_FAILED", {
      cause: error,
    });
    deliveryError.providerCode = error.code || "MOBILE_QUEUE_FAILED";
    throw deliveryError;
  }

  return {
    message: "OTP sent successfully",
    mobile: user.mobile,
  };
};

export const verifyLoginOTP = async ({ mobile, code }) => {
  const normalizedMobile = mobile?.trim();
  const normalizedCode = String(code ?? "").trim();

  if (!normalizedMobile || !normalizedCode) {
    throw new Error("Mobile and OTP are required");
  }

  const pendingLogin = await PendingLogin.findOne({
    mobile: normalizedMobile,
  });

  if (!pendingLogin) {
    throw new Error("LOGIN_SESSION_NOT_FOUND");
  }

  if (pendingLogin.expiresAt <= new Date()) {
    await PendingLogin.deleteOne({ _id: pendingLogin._id });
    throw new Error("LOGIN_SESSION_EXPIRED");
  }

  const existingUser = await userModel.findById(pendingLogin.userId);

  if (!existingUser || existingUser.mobile !== normalizedMobile) {
    await PendingLogin.deleteOne({ _id: pendingLogin._id });
    throw new Error("LOGIN_SESSION_NOT_FOUND");
  }

  const isOTPValid = await verifyMobileOtp(normalizedMobile, normalizedCode);

  if (!isOTPValid) {
    throw new Error("INVALID_LOGIN_OTP");
  }

  existingUser.mobileVerified = true;

  const accessToken = generateAccessToken(existingUser);
  const refreshToken = generateRefreshToken(existingUser);

  existingUser.refreshToken = refreshToken;
  await existingUser.save();

  await sendMobileLoginNotification({
    mobile: existingUser.mobile,
    name: existingUser.name,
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
      mobileVerified: existingUser.mobileVerified,
    },
  };
};
