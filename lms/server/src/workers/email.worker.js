import { Worker } from "bullmq";
import bullmqConnection from "../config/bullmq.js";
import PendingLogin from "../models/pendingLogin.models.js";
import PendingRegistration from "../models/pendingRegistration.models.js";
import { sendEmailOtp } from "../services/auth/otp/emailOtp.services.js";
import { createEmailOtpHandler } from "./otpDelivery.handlers.js";

const findPendingEmailOtp = (purpose, pendingId) => {
  if (purpose === "email-login") {
    return PendingLogin.findById(pendingId).select("+otpHash");
  }

  return PendingRegistration.findById(pendingId);
};

const emailWorker = new Worker(
  "email-queue",
  createEmailOtpHandler({
    sendEmailOTP: sendEmailOtp,
    findPending: findPendingEmailOtp,
  }),
  {
    connection: bullmqConnection,
    concurrency: 5,
  }
);

emailWorker.on("completed", (job) => {
  console.log(`Email OTP job completed: ${job.id}`);
});

emailWorker.on("failed", (job, error) => {
  console.error(`Email OTP job failed: ${job?.id}`, error.message);
});

emailWorker.on("error", (error) => {
  console.error("Email worker error:", error.message);
});


export default emailWorker;