import emailQueue from "../../../queues/email.queue.js";
import { generateEmailOTP, sendEmailOTP } from "../../emailOTP.services.js";

export const EMAIL_OTP_PURPOSES = {
  LOGIN: "email-login",
  REGISTRATION: "email-registration",
};

export const generateEmailOtp = generateEmailOTP;

export const queueEmailOtp = ({
  email,
  otp,
  purpose,
  pendingId,
  requestedAt,
}) =>
  emailQueue.add(
    "send-otp",
    {
      email,
      otp,
      purpose,
      pendingId,
      requestedAt,
    },
    {
      jobId: `${purpose}:${pendingId}:${requestedAt.getTime()}`,
    }
  );

export const sendEmailOtp = sendEmailOTP;
