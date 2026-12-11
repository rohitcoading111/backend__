import mobileQueue from "../../../queues/mobile.queue.js";
import {
  sendMobileOTP,
  verifyMobileOTP,
} from "./otp.services.js";

export const MOBILE_OTP_PURPOSES = {
  LOGIN: "mobile-login",
  REGISTRATION: "mobile-registration",
};

export const queueMobileOtp = async ({
  mobile,
  purpose,
  pendingId,
  requestedAt,
}) => {
  const jobId = `${purpose}:${pendingId}:${requestedAt.getTime()}`;
  return mobileQueue.add(
    "send-otp",
    {
      mobile,
      purpose,
      pendingId,
      requestedAt,
    },
    {
      jobId,
    }
  );
};

export const sendMobileOtp = sendMobileOTP;
export const verifyMobileOtp = verifyMobileOTP;