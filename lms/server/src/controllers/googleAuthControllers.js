import { firebaseAuth } from "../config/firebaseAdmin.js";
import { findOrCreateGoogleUser } from "../services/googleAuth.services.js";
import {
  generateAccessToken,
  generateRefreshToken,
} from "../utils/auth.utils.js";
import { setRefreshCookie } from "../utils/refreshCookie.js";
import { sendLoginNotification } from "../services/loginNotification.services.js";
import { sendRegistrationNotification } from "../services/registrationNotification.services.js";

export const googleAuth = async (req, res) => {
  try {
    const { idToken, role = "STUDENT" } = req.body;

    if (!idToken || typeof idToken !== "string") {
      return res.status(400).json({
        success: false,
        message: "Google idToken is required",
      });
    }

    const decoded = await firebaseAuth.verifyIdToken(idToken);

    const googleUser = {
      googleId: decoded.uid,
      name: decoded.name,
      email: decoded.email,
      emailVerified: decoded.email_verified === true,
      avatar: decoded.picture || null,
    };

    const { user, isNewUser } = await findOrCreateGoogleUser(googleUser, {
      createIfMissing: true,
      role,
    });

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    user.refreshToken = refreshToken;
    await user.save();

    setRefreshCookie(res, refreshToken);

    try {
      if (isNewUser) {
        await sendRegistrationNotification({
          email: user.email,
          name: user.name,
        });
      } else {
        await sendLoginNotification({
          email: user.email,
          name: user.name,
          loginMethod: "Google",
        });
      }
    } catch (notificationError) {
      console.error(
        "Google notification failed:",
        notificationError.message
      );
    }

    return res.status(200).json({
      success: true,
      message: isNewUser
        ? "Google registration successful"
        : "Google authentication successful",
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          avatar: user.avatar,
          instructorCode: user.instructorCode || null,
          adminType: user.adminType,
          organizationId: user.organizationId,
          hiredBy: user.hiredBy,
          employmentStatus: user.employmentStatus,
        },
        accessToken,
      },
    });
  } catch (error) {
    console.error("Google Auth Error:", error.message);

    if (
      error.message === "GOOGLE_ACCOUNT_LINK_REQUIRED" ||
      error.message === "ANOTHER_GOOGLE_ACCOUNT_LINKED"
    ) {
      return res.status(409).json({
        success: false,
        message: "This account cannot be linked automatically.",
      });
    }

    if (error.message === "INVALID_ROLE") {
      return res.status(400).json({
        success: false,
        message: "A valid role is required",
      });
    }

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Account already exists. Please try again.",
      });
    }

    if (error.message === "GOOGLE_ACCOUNT_NOT_VERIFIED") {
      return res.status(401).json({
        success: false,
        message: "Google email verification failed",
      });
    }

    return res.status(401).json({
      success: false,
      message: "Google authentication failed",
    });
  }
};