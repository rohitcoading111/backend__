import {
  registerUser as registerUserService,
} from "../services/auth/registration/emailRegistration.services.js";
import { LoginUser } from "../services/auth/login/login.services.js";
import config from "../config/config.js";
import jwt from "jsonwebtoken";
import {
  LogoutUser,
  refreshTokenService,
} from "../services/auth/session/session.services.js";
import {
  startMobileRegistration,
} from "../services/auth/registration/mobileRegistration.services.js";
import { clearRefreshCookie } from "../utils/refreshCookie.js";
import {
  startPasswordReset,
  verifyPasswordResetOTP,
  resetPassword,
} from "../services/auth/password-reset/passwordReset.services.js";




export const registerUser = async (req, res) => {
  try {
    const email = req.body.email?.trim().toLowerCase();
    const mobile = req.body.mobile?.trim();

    // Accept only public registration roles
    const role = String(req.body.role ?? "STUDENT")
      .trim()
      .toUpperCase();

    if (!["STUDENT", "INSTRUCTOR"].includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Invalid role. Only STUDENT and INSTRUCTOR registration is allowed.",
      });
    }

    // At least one identifier is required
    if (!email && !mobile) {
      return res.status(400).json({
        success: false,
        message: "Email or mobile number is required",
      });
    }

    // MOBILE REGISTRATION
    if (mobile) {
      const result = await startMobileRegistration({
        ...req.body,
        role,
        email,
        mobile,
        file: req.file,
      });

      return res.status(202).json({
        success: true,
        message: result.message,
        data: {
          mobile: result.mobile,
          role,
          otpRequired: true,
        },
      });
    }

    // EMAIL REGISTRATION
    const result = await registerUserService({
      ...req.body,
      role,
      email,
      file: req.file,
    });

    return res.status(202).json({
      success: true,
      message: result.message,
      data: {
        email: result.email,
        role,
        otpRequired: result.otpRequired,
      },
    });

  } catch (error) {
    if (error.message === "MOBILE_OTP_SEND_FAILED") {
      console.error("Mobile OTP delivery failed:", {
        providerError: error.providerCode,
      });

      return res.status(502).json({
        success: false,
        message: "Could not send verification OTP. Please try again.",
        code: "MOBILE_OTP_SEND_FAILED",
      });
    }

    if (error.message === "MOBILE_OTP_SEND_FAILED") {
      console.error("Mobile OTP queue failed:", {
        providerCode: error.providerCode,
      });

      return res.status(502).json({
        success: false,
        message: "Could not send verification OTP. Please try again.",
        code: "MOBILE_OTP_SEND_FAILED",
      });
    }

    if (error.message === "EMAIL_OTP_SEND_FAILED") {
      console.error("Registration OTP delivery failed:", {
        providerCode: error.providerCode || "EMAIL_DELIVERY_FAILED",
        providerStatus: error.providerStatus,
      });

      return res.status(502).json({
        success: false,
        message: "Could not send verification email. Please try again.",
        code: error.providerCode || "EMAIL_DELIVERY_FAILED",
      });
    }

    console.error("Register Controller Error:", {
      name: error.name,
      message: error.message,
      code: error.code,
      stack: error.stack,
    });

    if (
      error.message === "User already exists" ||
      error.message === "Email or mobile number already exists" ||
      error.message === "Mobile number is already registered" ||
      error.message?.includes("already pending") ||
      error.code === 11000
    ) {
      return res.status(409).json({
        success: false,
        message: error.message || "Duplicate registration",
      });
    }

    if (
      error.message === "OTP send limit reached. Please try again later" ||
      error.message === "Please wait before requesting another OTP"
    ) {
      return res.status(429).json({
        success: false,
        message: error.message,
      });
    }

    if (
      error.message?.startsWith("Name, mobile") ||
      error.message?.startsWith("Enter mobile number") ||
      error.message === "Email is required for email registration" ||
      error.message === "Email or mobile number is required"
    ) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};



export const Login = async (req, res) => {
  try {
    const result = await LoginUser(req.body);

    return res.status(202).json({
      success: true,
      message: result.message,
      data: {
        mobile: result.mobile,
        otpRequired: true,
      },
    });
  } catch (error) {
    if (error.message === "Invalid email or password") {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    if (error.message === "Email or mobile number is required") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    if (error.message === "LOGIN_MOBILE_REQUIRED") {
      return res.status(400).json({
        success: false,
        message: "A registered mobile number is required for OTP login",
      });
    }

    if (error.message === "OTP_COOLDOWN") {
      return res.status(429).json({
        success: false,
        message: "Please wait 60 seconds before requesting another OTP",
      });
    }

    if (error.message === "OTP_RATE_LIMIT") {
      return res.status(429).json({
        success: false,
        message: "OTP limit reached. Please try again later",
      });
    }

    if (error.code?.startsWith("GMAIL_")) {
      console.error("Email login OTP delivery failed:", error.code);

      return res.status(
        error.code === "GMAIL_QUOTA_OR_RATE_LIMIT" ? 429 : 502
      ).json({
        success: false,
        message: "Could not send email OTP. Please try again.",
      });
    }

    console.error("Login Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const RefreshToken = async (req, res) => {
  try {
    const { refreshToken } = req.cookies;

    if (!refreshToken) {
      return res.status(401).json({
        success: false,
        message: "Refresh token not found",
      });
    }

    const decoded = jwt.verify(
      refreshToken,
      config.REFRESH_TOKEN_SECRET
    );

    const accessToken = await refreshTokenService(
      decoded,
      refreshToken
    );

    return res.status(200).json({
      success: true,
      message: "Refresh token verified",
      data: {
        accessToken,
      },
    });

  } catch (error) {
    console.error("Refresh token error:", error);

    return res.status(401).json({
      success: false,
      message: "Invalid or expired refresh token",
    });
  }
};

export const Logout = async (req, res) => {
  const refreshToken = req.cookies?.refreshToken;
  const accessToken = req.headers.authorization?.match(/^Bearer\s+(.+)$/i)?.[1];
  let userId;

  if (accessToken) {
    try {
      userId = jwt.verify(accessToken, config.ACCESS_TOKEN_SECRET).id;
    } catch (error) {
      if (
        error.name !== "TokenExpiredError" &&
        error.name !== "JsonWebTokenError"
      ) {
        throw error;
      }
    }
  }

  await LogoutUser({ refreshToken, userId });
  clearRefreshCookie(res);

  return res.status(200).json({
    success: true,
    message: "User logged out successfully",
  });
};

export const getMe = async (req, res) => {
  return res.status(200).json({
    success: true,
    message: "Authenticated user",
    data: {
      user: req.user,
    },
  });
};

export const adminTest = async (req, res) => {
  return res.status(200).json({
    success: true,
    message: "Admin access granted",
    data: {
      user: req.user,
    },
  });
};



export const forgotPasswordController = async (req, res) => {
  try {
    const result = await startPasswordReset({
      identifier: req.body.identifier,
    });

    return res.status(200).json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    if (error.message === "OTP_COOLDOWN") {
      return res.status(429).json({
        success: false,
        message: "Please wait before requesting another OTP.",
      });
    }

    if (error.message === "OTP_RATE_LIMIT") {
      return res.status(429).json({
        success: false,
        message: "OTP request limit reached. Please try later.",
      });
    }

    console.error("Forgot Password Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to process the request.",
    });
  }
};

export const verifyPasswordResetOTPController = async (req, res) => {
  try {
    const result = await verifyPasswordResetOTP({
      identifier: req.body.identifier,
      code: req.body.code,
    });

    return res.status(200).json({
      success: true,
      message: "OTP verified successfully.",
      data: {
        resetToken: result.resetToken,
      },
    });
  } catch (error) {
    const clientErrors = [
      "INVALID_RESET_OTP",
      "RESET_SESSION_EXPIRED",
      "RESET_SESSION_NOT_FOUND",
      "RESET_OTP_ATTEMPTS_EXCEEDED",
    ];

    if (clientErrors.includes(error.message)) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired OTP. Please request a new one.",
      });
    }

    console.error("Reset OTP Verification Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to verify OTP.",
    });
  }
};

export const resetPasswordController = async (req, res) => {
  try {
    await resetPassword({
      resetToken: req.body.resetToken,
      newPassword: req.body.newPassword,
      confirmPassword: req.body.confirmPassword,
    });

    return res.status(200).json({
      success: true,
      message:
        "Password reset successfully. Please log in with your new password.",
    });
  } catch (error) {
    const clientErrors = [
      "INVALID_RESET_TOKEN",
      "RESET_SESSION_EXPIRED",
      "PASSWORD_MISMATCH",
      "INVALID_NEW_PASSWORD",
    ];

    if (clientErrors.includes(error.message)) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    console.error("Password Reset Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to reset password.",
    });
  }
};


// User ke OTP ko verify karne wala controller
export default registerUser;