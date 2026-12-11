import crypto from "node:crypto";

import User from "../../../models/user.models.js";
import PendingRegistration from "../../../models/pendingRegistration.models.js";
import {
  generateAccessToken,
  generateRefreshToken,
} from "../../../utils/auth.utils.js";
import bcrypt from "bcryptjs";
import {
  sendRegistrationNotification,
} from "../../registrationNotification.services.js";
import {
  EMAIL_OTP_PURPOSES,
  generateEmailOtp,
  queueEmailOtp,
} from "../otp/emailOtp.services.js";
import {
  prepareRegistrationData,
  uploadAvatar,
} from "./registration.helpers.js";
import { OTP_TTL_MS } from "../otp/otp.constants.js";
import { hashOtp } from "../otp/otp.helpers.js";

const normalizeEmail = (email) =>
  email?.trim().toLowerCase();

export const registerUser = async (user) => {
  const normalizedEmail = normalizeEmail(user.email);
  const normalizedMobile = user.mobile?.trim() || undefined;
  const normalizedRole = String(user.role || "STUDENT")
    .trim()
    .toUpperCase();

  if (!["STUDENT", "INSTRUCTOR"].includes(normalizedRole)) {
    throw new Error("INVALID_ROLE");
  }

  if (!normalizedEmail) {
    throw new Error("Email is required for email registration");
  }

  if (!user.password || user.password.length < 8) {
    throw new Error("Password must be at least 8 characters");
  }

  const registrationData = prepareRegistrationData(user);
  const existingUser = await User.findOne({
    $or: [
      { email: normalizedEmail },
      ...(normalizedMobile ? [{ mobile: normalizedMobile }] : []),
    ],
  });

  if (existingUser) {
    throw new Error("Email or mobile number already exists");
  }

  const existingPending = await PendingRegistration.findOne({
    email: normalizedEmail,
  });

  if (existingPending) {
    throw new Error(
      "Registration already pending for this email. Resend OTP flow is not implemented yet."
    );
  }

  const hashedPassword = await bcrypt.hash(user.password, 10);
  const avatarData = await uploadAvatar(user.file);
  const otp = generateEmailOtp();
  const emailOtpHash = hashOtp(otp);
  const now = new Date();

  const pending = await PendingRegistration.create({
    name: user.name,
    email: normalizedEmail,
    mobile: normalizedMobile,
    password: hashedPassword,
    avatar: avatarData,
    role: normalizedRole,
    ...registrationData,
    emailOtpHash,
    expiresAt: new Date(now.getTime() + OTP_TTL_MS),
    otpWindowStartedAt: now,
    otpSendCount: 1,
    lastOtpSentAt: now,
  });

  try {
    await queueEmailOtp({
      email: normalizedEmail,
      otp,
      purpose: EMAIL_OTP_PURPOSES.REGISTRATION,
      pendingId: pending._id.toString(),
      requestedAt: pending.lastOtpSentAt,
    });
  } catch (error) {
    await PendingRegistration.deleteOne({ _id: pending._id });

    const deliveryError = new Error("EMAIL_OTP_SEND_FAILED", {
      cause: error,
    });
    deliveryError.providerCode =
      error.code || "EMAIL_DELIVERY_FAILED";
    deliveryError.providerStatus = error.statusCode;
    throw deliveryError;
  }

  return {
    message: "Verification OTP sent to your email",
    email: normalizedEmail,
    role: normalizedRole,
    otpRequired: true,
  };
};

export const verifyEmailRegistration = async ({ email, code }) => {
  const normalizedEmail = normalizeEmail(email);

  if (!normalizedEmail || !code) {
    throw new Error("Email and OTP are required");
  }

  const pending = await PendingRegistration.findOne({
    email: normalizedEmail,
  });

  if (!pending) {
    throw new Error("Registration not found or already completed");
  }

  if (pending.expiresAt <= new Date()) {
    await PendingRegistration.deleteOne({ _id: pending._id });
    throw new Error("OTP expired. Please register again");
  }

  const submittedHash = hashOtp(code);

  if (!pending.emailOtpHash || submittedHash !== pending.emailOtpHash) {
    throw new Error("Invalid OTP");
  }

  const existingUser = await User.findOne({
    email: normalizedEmail,
  });

  if (existingUser) {
    await PendingRegistration.deleteOne({ _id: pending._id });
    throw new Error("Email already registered");
  }

  const selectedRole = String(pending.role || "STUDENT")
    .trim()
    .toUpperCase();

  if (!["STUDENT", "INSTRUCTOR"].includes(selectedRole)) {
    throw new Error("INVALID_ROLE");
  }

  const accountType = pending.accountType || "STUDENT";
  let userData = {
    name: pending.name,
    email: normalizedEmail,
    password: pending.password,
    avatar: pending.avatar,
    isVerified: true,
    role: selectedRole,
    accountType,
    sellerStatus: "NOT_APPLIED",
  };

  if (accountType === "BUSINESS") {
    if (
      !pending.businessProfile?.businessName ||
      !pending.businessProfile?.businessType ||
      !pending.sellerAgreement?.version ||
      !pending.sellerAgreement?.acceptedAt
    ) {
      throw new Error("BUSINESS_REGISTRATION_DATA_INCOMPLETE");
    }

    userData = {
      ...userData,
      accountType: "BUSINESS",
      sellerStatus: "PENDING",
      businessProfile: {
        businessName: pending.businessProfile.businessName,
        businessType: pending.businessProfile.businessType,
      },
      sellerAgreement: {
        version: pending.sellerAgreement.version,
        acceptedAt: pending.sellerAgreement.acceptedAt,
      },
    };
  }

  if (selectedRole === "INSTRUCTOR") {
    userData.instructorCode =
      `INS-${crypto.randomBytes(10).toString("hex").toUpperCase()}`;
    userData.employmentStatus = "INDEPENDENT";
    userData.organizationId = null;
    userData.hiredBy = null;
  }

  const newUser = await User.create(userData);
  const accessToken = generateAccessToken(newUser);
  const refreshToken = generateRefreshToken(newUser);

  newUser.refreshToken = refreshToken;
  await newUser.save();

  await sendRegistrationNotification({
    email: newUser.email,
    name: newUser.name,
  });

  await PendingRegistration.deleteOne({ _id: pending._id });

  return {
    message: "Email verified and registration successful",
    accessToken,
    refreshToken,
    user: {
      id: newUser._id,
      name: newUser.name,
      email: newUser.email,
      role: newUser.role,
      instructorCode: newUser.instructorCode || null,
      accountType: newUser.accountType,
      sellerStatus: newUser.sellerStatus,
      businessProfile: newUser.businessProfile,
      employmentStatus: newUser.employmentStatus,
      organizationId: newUser.organizationId,
    },
  };
};
