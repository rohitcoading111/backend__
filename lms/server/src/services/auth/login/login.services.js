import bcrypt from "bcryptjs";

import userModel from "../../../models/user.models.js";
import { startEmailLoginOTP } from "./emailLogin.services.js";
import { startLoginOTP } from "./mobileLogin.services.js";

export const LoginUser = async ({ email, mobile, password }) => {
  const normalizedEmail = email?.trim().toLowerCase();
  const normalizedMobile = mobile?.trim();

  if (!normalizedEmail && !normalizedMobile) {
    throw new Error("Email or mobile number is required");
  }

  const user = await userModel
    .findOne({
      $or: [
        ...(normalizedEmail ? [{ email: normalizedEmail }] : []),
        ...(normalizedMobile ? [{ mobile: normalizedMobile }] : []),
      ],
    })
    .select("+password");

  if (!user?.password || !password) {
    throw new Error("Invalid email or password");
  }

  if (!(await bcrypt.compare(password, user.password))) {
    throw new Error("Invalid email or password");
  }

  if (normalizedMobile) {
    if (!user.mobile) {
      throw new Error("LOGIN_MOBILE_REQUIRED");
    }

    await startLoginOTP(user);

    return {
      message: "Password verified. OTP sent to registered mobile.",
      mobile: user.mobile,
    };
  }

  if (!user.email) {
    throw new Error("LOGIN_EMAIL_REQUIRED");
  }

  return startEmailLoginOTP(user);
};
