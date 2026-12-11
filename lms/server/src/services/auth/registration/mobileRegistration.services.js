import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import User from "../../../models/user.models.js";
import PendingRegistration from "../../../models/pendingRegistration.models.js";
import { generateAccessToken, generateRefreshToken } from "../../../utils/auth.utils.js";
import { sendMobileRegistrationNotification } from "../../registrationNotification.services.js";
import {
  MOBILE_OTP_PURPOSES,
  queueMobileOtp,
  verifyMobileOtp,
} from "../otp/mobileOtp.services.js";
import {
  MAX_OTP_SENDS_PER_WINDOW,
  OTP_RESEND_COOLDOWN_MS,
  OTP_SEND_WINDOW_MS,
  OTP_TTL_MS,
} from "../otp/otp.constants.js";
import {
  prepareRegistrationData,
  throwDuplicateRegistrationError,
  uploadAvatar,
} from "./registration.helpers.js";

const normalizeEmail = (email) => email?.trim().toLowerCase() || undefined;
const normalizeRole = (role) => {
  const r = String(role || "STUDENT").trim().toUpperCase();
  if (!["STUDENT", "INSTRUCTOR"].includes(r)) throw new Error("INVALID_ROLE");
  return r;
};

export const startMobileRegistration = async ({
  name,
  email,
  mobile,
  password,
  file,
  role,
}) => {
  const normalizedName = name?.trim();
  const normalizedEmail = normalizeEmail(email);
  const normalizedMobile = mobile?.trim();
  const normalizedRole = normalizeRole(role);

  if (!normalizedName || !normalizedMobile || !password) {
    throw new Error("Name, mobile and password are required");
  }
  if (password.length < 8) throw new Error("Password must be at least 8 characters");
  if (!/^\+[1-9]\d{7,14}$/.test(normalizedMobile)) {
    throw new Error("Enter mobile number with country code, e.g. +919876543210");
  }

  const existingUser = await User.findOne({
    $or: [{ mobile: normalizedMobile }, ...(normalizedEmail ? [{ email: normalizedEmail }] : [])],
  });
  if (existingUser) throw new Error("Email or mobile number already exists");

  const now = new Date();
  if (
    normalizedEmail &&
    (await PendingRegistration.exists({
      email: normalizedEmail,
      mobile: { $ne: normalizedMobile },
      expiresAt: { $gt: now },
    }))
  ) {
    throw new Error("Email or mobile number already exists");
  }

  let pending = await PendingRegistration.findOne({ mobile: normalizedMobile });
  if (pending?.expiresAt <= now) {
    await PendingRegistration.deleteOne({ _id: pending._id });
    pending = null;
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const avatarData = file
    ? await uploadAvatar(file)
    : pending?.avatar ?? { url: null, fileId: null };
  const baseData = {
    name: normalizedName,
    email: normalizedEmail,
    mobile: normalizedMobile,
    password: hashedPassword,
    avatar: avatarData,
    role: normalizedRole,
    ...prepareRegistrationData(),
    expiresAt: new Date(now.getTime() + OTP_TTL_MS),
  };

  try {
    if (!pending) {
      pending = await PendingRegistration.create({
        ...baseData,
        otpWindowStartedAt: now,
        otpSendCount: 0,
      });
    } else {
      Object.assign(pending, baseData);
      if (
        !pending.otpWindowStartedAt ||
        pending.otpWindowStartedAt <=
          new Date(now.getTime() - OTP_SEND_WINDOW_MS)
      ) {
        pending.otpWindowStartedAt = now;
        pending.otpSendCount = 0;
      }
    }

    if (pending.otpSendCount >= MAX_OTP_SENDS_PER_WINDOW) {
      throw new Error("OTP send limit reached. Please try again later");
    }
    if (
      pending.lastOtpSentAt &&
      now.getTime() - new Date(pending.lastOtpSentAt).getTime() <
        OTP_RESEND_COOLDOWN_MS
    ) {
      throw new Error("Please wait before requesting another OTP");
    }

    pending.otpSendCount = (pending.otpSendCount || 0) + 1;
    pending.lastOtpSentAt = now;
    await pending.save();
  } catch (error) {
    throwDuplicateRegistrationError(error);
  }

  try {
    await queueMobileOtp({
      mobile: normalizedMobile,
      purpose: MOBILE_OTP_PURPOSES.REGISTRATION,
      pendingId: pending._id.toString(),
      requestedAt: now,
    });
  } catch (error) {
    await PendingRegistration.deleteOne({ _id: pending._id });

    const deliveryError = new Error("MOBILE_OTP_SEND_FAILED", {
      cause: error,
    });
    deliveryError.providerCode = error.code || "MOBILE_QUEUE_FAILED";
    throw deliveryError;
  }

  return {
    message: "OTP sent successfully",
    mobile: normalizedMobile,
    role: normalizedRole,
  };
};

export const completeMobileRegistration = async ({ mobile, code }) => {
  const normalizedMobile = mobile?.trim();
  const normalizedCode = String(code ?? "").trim();
  if (!normalizedMobile || !normalizedCode) {
    throw new Error("Mobile number and OTP are required");
  }

  const pending = await PendingRegistration.findOne({ mobile: normalizedMobile });
  if (!pending) throw new Error("No pending registration found");
  if (pending.expiresAt <= new Date()) {
    await PendingRegistration.deleteOne({ _id: pending._id });
    throw new Error("Registration expired. Please register again");
  }

  if (!(await verifyMobileOtp(normalizedMobile, normalizedCode))) {
    throw new Error("Invalid or expired OTP");
  }

  const existingUser = await User.findOne({
    $or: [{ mobile: normalizedMobile }, ...(pending.email ? [{ email: pending.email }] : [])],
  });
  if (existingUser) {
    await PendingRegistration.deleteOne({ _id: pending._id });
    throw new Error("Email or mobile number already exists");
  }

  const selectedRole = normalizeRole(pending.role);
  const instructorFields =
    selectedRole === "INSTRUCTOR"
      ? {
          instructorCode: `INS-${crypto.randomBytes(10).toString("hex").toUpperCase()}`,
          employmentStatus: "INDEPENDENT",
          organizationId: null,
          hiredBy: null,
        }
      : {};

  let newUser;
  try {
    newUser = await User.create({
      name: pending.name,
      email: pending.email,
      mobile: pending.mobile,
      password: pending.password,
      avatar: pending.avatar,
      mobileVerified: true,
      role: selectedRole,
      accountType: "STUDENT",
      sellerStatus: "NOT_APPLIED",
      ...instructorFields,
    });
  } catch (error) {
    throwDuplicateRegistrationError(error);
  }

  const accessToken = generateAccessToken(newUser);
  const refreshToken = generateRefreshToken(newUser);
  newUser.refreshToken = refreshToken;
  await newUser.save();

  await sendMobileRegistrationNotification({
    mobile: newUser.mobile,
    name: newUser.name,
  });
  await PendingRegistration.deleteOne({ _id: pending._id });

  return {
    message: "Mobile verified and account created successfully",
    accessToken,
    refreshToken,
    user: {
      id: newUser._id,
      name: newUser.name,
      email: newUser.email,
      mobile: newUser.mobile,
      mobileVerified: newUser.mobileVerified,
      role: newUser.role,
      instructorCode: newUser.instructorCode || null,
      accountType: newUser.accountType,
      sellerStatus: newUser.sellerStatus,
      employmentStatus: newUser.employmentStatus,
      organizationId: newUser.organizationId,
    },
  };
};