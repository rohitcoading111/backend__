import User from "../models/user.models.js";
import crypto from "node:crypto";

export const findOrCreateGoogleUser = async (
  googleUser,
  { createIfMissing = true, role = "STUDENT" } = {}
) => {
  const { googleId, name, email, emailVerified, avatar } = googleUser;

  const normalizedEmail = email?.trim().toLowerCase();

  if (!googleId || !normalizedEmail || emailVerified !== true) {
    throw new Error("GOOGLE_ACCOUNT_NOT_VERIFIED");
  }

  // 1. Already-linked Google user
  const googleLinkedUser = await User.findOne({ googleId });

  if (googleLinkedUser) {
    if (!googleLinkedUser.avatar?.url && avatar) {
      googleLinkedUser.avatar = {
        ...googleLinkedUser.avatar?.toObject?.(),
        url: avatar,
        fileId: googleLinkedUser.avatar?.fileId || null,
      };
      await googleLinkedUser.save();
    }

    return {
      user: googleLinkedUser,
      isNewUser: false,
    };
  }

  // 2. Existing account with the same verified email (includes legacy Google users)
  const existingUser = await User.findOne({
    email: normalizedEmail,
  });

  if (existingUser) {
    existingUser.googleId = googleId;
    existingUser.isVerified = true;

    if (!existingUser.avatar?.url && avatar) {
      existingUser.avatar = {
        ...existingUser.avatar?.toObject?.(),
        url: avatar,
        fileId: existingUser.avatar?.fileId || null,
      };
    }

    await existingUser.save();

    return {
      user: existingUser,
      isNewUser: false,
    };
  }

  if (!createIfMissing) {
    return {
      user: null,
      isNewUser: false,
    };
  }

  const normalizedRole = String(role).trim().toUpperCase();
  if (!["STUDENT", "INSTRUCTOR"].includes(normalizedRole)) {
    throw new Error("INVALID_ROLE");
  }

  const userData = {
    googleId,
    name: name?.trim() || "Google User",
    email: normalizedEmail,
    password: undefined,
    isVerified: true,
    role: normalizedRole,
    avatar: {
      url: avatar || null,
      fileId: null,
    },
  };

  if (normalizedRole === "INSTRUCTOR") {
    userData.instructorCode = `INS-${crypto
      .randomBytes(10)
      .toString("hex")
      .toUpperCase()}`;
    userData.employmentStatus = "INDEPENDENT";
    userData.organizationId = null;
    userData.hiredBy = null;
  }

  // 3. New Google user
  const newUser = await User.create(userData);

  return {
    user: newUser,
    isNewUser: true,
  };
};