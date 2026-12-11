import crypto from "node:crypto";
import bcrypt from "bcryptjs";

import userModel from "../../../models/user.models.js";
import PendingRegistration from "../../../models/pendingRegistration.models.js";
import {
  generateAccessToken,
  generateRefreshToken,
} from "../../../utils/auth.utils.js";
import {
  sendMobileRegistrationNotification,
} from "../../registrationNotification.services.js";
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

const normalizeEmail = (email) =>
  email?.trim().toLowerCase() || undefined;

export const startMobileRegistration = async ({
  name,
  email,
  mobile,
  password,
  file,
  role,
  accountType,
  businessName,
  businessType,
  agreementAccepted,
}) => {
  const normalizedName = name?.trim();
  const normalizedEmail = normalizeEmail(email);
  const normalizedMobile = mobile?.trim();
  const normalizedRole = String(role || "STUDENT")
    .trim()
    .toUpperCase();

  if (!["STUDENT", "INSTRUCTOR"].includes(normalizedRole)) {
    throw new Error("INVALID_ROLE");
  }

  if (!normalizedName || !normalizedMobile || !password) {
    throw new Error("Name, mobile and password are required");
  }

  if (password.length < 8) {
    throw new Error("Password must be at least 8 characters");
  }

  if (!/^\+[1-9]\d{7,14}$/.test(normalizedMobile)) {
    throw new Error(
      "Enter mobile number with country code, e.g. +919876543210"
    );
  }

  const registrationData = prepareRegistrationData({
    accountType,
    businessName,
    businessType,
    agreementAccepted,
  });
  const identifiers = [
    { mobile: normalizedMobile },
    ...(normalizedEmail ? [{ email: normalizedEmail }] : []),
  ];
  const existingUser = await userModel.findOne({
    $or: identifiers,
  });

  if (existingUser) {
    throw new Error("Email or mobile number already exists");
  }

  const now = new Date();
  let pendingRegistration = await PendingRegistration.findOne({
    mobile: normalizedMobile,
  });

  if (pendingRegistration?.expiresAt <= now) {
    await PendingRegistration.deleteOne({
      _id: pendingRegistration._id,
    });
    pendingRegistration = null;
  }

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

  const hashedPassword = await bcrypt.hash(password, 10);
  let avatarData = pendingRegistration?.avatar ?? {
    url: null,
    fileId: null,
  };

  if (file) {
    avatarData = await uploadAvatar(file);
  }

  if (!pendingRegistration) {
    try {
      pendingRegistration = await PendingRegistration.create({
        name: normalizedName,
        email: normalizedEmail,
        mobile: normalizedMobile,
        password: hashedPassword,
        avatar: avatarData,
        role: normalizedRole,
        ...registrationData,
        expiresAt: new Date(now.getTime() + OTP_TTL_MS),
        otpWindowStartedAt: now,
        otpSendCount: 0,
      });
    } catch (error) {
      throwDuplicateRegistrationError(error);
    }
  }

  await PendingRegistration.updateOne(
    {
      _id: pendingRegistration._id,
      $or: [
        { otpWindowStartedAt: { $exists: false } },
        {
          otpWindowStartedAt: {
            $lte: new Date(now.getTime() - OTP_SEND_WINDOW_MS),
          },
        },
      ],
    },
    {
      $set: {
        otpWindowStartedAt: now,
        otpSendCount: 0,
      },
    }
  );

  await PendingRegistration.updateOne(
    {
      _id: pendingRegistration._id,
      otpSendCount: { $exists: false },
    },
    {
      $set: { otpSendCount: 0 },
    }
  );

  const cooldownBoundary = new Date(
    now.getTime() - OTP_RESEND_COOLDOWN_MS
  );
  const reservedRegistration =
    await PendingRegistration.findOneAndUpdate(
      {
        _id: pendingRegistration._id,
        otpSendCount: { $lt: MAX_OTP_SENDS_PER_WINDOW },
        $or: [
          { lastOtpSentAt: { $exists: false } },
          { lastOtpSentAt: { $lte: cooldownBoundary } },
        ],
      },
      {
        $set: { lastOtpSentAt: now },
        $inc: { otpSendCount: 1 },
      },
      { returnDocument: "after" }
    );

  if (!reservedRegistration) {
    const currentRegistration =
      await PendingRegistration.findById(pendingRegistration._id);

    if (
      currentRegistration?.otpSendCount >=
      MAX_OTP_SENDS_PER_WINDOW
    ) {
      throw new Error(
        "OTP send limit reached. Please try again later"
      );
    }

    throw new Error("Please wait before requesting another OTP");
  }

  try {
    reservedRegistration.name = normalizedName;
    reservedRegistration.email = normalizedEmail;
    reservedRegistration.password = hashedPassword;
    reservedRegistration.avatar = avatarData;
    reservedRegistration.role = normalizedRole;
    reservedRegistration.accountType = registrationData.accountType;
    reservedRegistration.businessProfile =
      registrationData.businessProfile;
    reservedRegistration.sellerAgreement =
      registrationData.sellerAgreement;
    reservedRegistration.expiresAt =
      new Date(now.getTime() + OTP_TTL_MS);

    await reservedRegistration.save();

    await queueMobileOtp({
      mobile: normalizedMobile,
      purpose: MOBILE_OTP_PURPOSES.REGISTRATION,
      pendingId: reservedRegistration._id.toString(),
      requestedAt: now,
    });
  } catch (error) {
    throwDuplicateRegistrationError(error);
  }

  return {
    message: "OTP sent successfully",
    mobile: normalizedMobile,
    role: normalizedRole,
  };
};

export const completeMobileRegistration = async ({
  mobile,
  code,
}) => {
  const normalizedMobile = mobile?.trim();
  const normalizedCode = String(code ?? "").trim();

  if (!normalizedMobile || !normalizedCode) {
    throw new Error("Mobile number and OTP are required");
  }

  const pendingUser = await PendingRegistration.findOne({
    mobile: normalizedMobile,
  });

  if (!pendingUser) {
    throw new Error("No pending registration found");
  }

  if (pendingUser.expiresAt <= new Date()) {
    await PendingRegistration.deleteOne({
      _id: pendingUser._id,
    });
    throw new Error("Registration expired. Please register again");
  }

  const isVerified = await verifyMobileOtp(
    normalizedMobile,
    normalizedCode
  );

  if (!isVerified) {
    throw new Error("Invalid or expired OTP");
  }

  const identifiers = [
    { mobile: normalizedMobile },
    ...(pendingUser.email ? [{ email: pendingUser.email }] : []),
  ];
  const existingUser = await userModel.findOne({
    $or: identifiers,
  });

  if (existingUser) {
    await PendingRegistration.deleteOne({
      _id: pendingUser._id,
    });
    throw new Error("Email or mobile number already exists");
  }

  const selectedRole = String(pendingUser.role || "STUDENT")
    .trim()
    .toUpperCase();

  if (!["STUDENT", "INSTRUCTOR"].includes(selectedRole)) {
    throw new Error("INVALID_ROLE");
  }

  const accountType = pendingUser.accountType || "STUDENT";
  let userData = {
    name: pendingUser.name,
    email: pendingUser.email,
    mobile: pendingUser.mobile,
    password: pendingUser.password,
    avatar: pendingUser.avatar,
    mobileVerified: true,
    role: selectedRole,
    accountType,
    sellerStatus: "NOT_APPLIED",
  };

  if (accountType === "BUSINESS") {
    const businessName =
      pendingUser.businessProfile?.businessName;
    const businessType =
      pendingUser.businessProfile?.businessType;
    const agreementVersion =
      pendingUser.sellerAgreement?.version;
    const agreementAcceptedAt =
      pendingUser.sellerAgreement?.acceptedAt;

    if (
      !businessName ||
      !["INDIVIDUAL", "COMPANY", "INSTITUTE"].includes(
        businessType
      ) ||
      !agreementVersion ||
      !agreementAcceptedAt
    ) {
      throw new Error("BUSINESS_REGISTRATION_DATA_INVALID");
    }

    userData = {
      ...userData,
      accountType: "BUSINESS",
      sellerStatus: "PENDING",
      businessProfile: pendingUser.businessProfile,
      sellerAgreement: pendingUser.sellerAgreement,
    };
  }

  if (selectedRole === "INSTRUCTOR") {
    userData.instructorCode =
      `INS-${crypto.randomBytes(10).toString("hex").toUpperCase()}`;
    userData.employmentStatus = "INDEPENDENT";
    userData.organizationId = null;
    userData.hiredBy = null;
  }

  let newUser;

  try {
    newUser = await userModel.create(userData);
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

  await PendingRegistration.deleteOne({
    _id: pendingUser._id,
  });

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
      businessProfile: newUser.businessProfile,
      employmentStatus: newUser.employmentStatus,
      organizationId: newUser.organizationId,
    },
  };
};
