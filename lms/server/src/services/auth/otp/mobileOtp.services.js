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
  console.log("[F2S-LOG][1] Adding job to mobileQueue", { mobile, purpose, jobId });

  const job = await mobileQueue.add(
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

  console.log("[F2S-LOG][2] Job added", { jobId: job.id });
  return job;
};

export const sendMobileOtp = sendMobileOTP;
export const verifyMobileOtp = verifyMobileOTP;