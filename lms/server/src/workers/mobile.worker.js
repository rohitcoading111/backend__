import { Worker } from "bullmq";
import bullmqConnection from "../config/bullmq.js";
import PendingLogin from "../models/pendingLogin.models.js";
import PendingRegistration from "../models/pendingRegistration.models.js";
import { sendMobileOtp } from "../services/auth/otp/mobileOtp.services.js";
import { createMobileOtpHandler } from "./otpDelivery.handlers.js";

const findPendingMobileOtp = (purpose, pendingId) => {
  if (purpose === "mobile-login") {
    return PendingLogin.findById(pendingId);
  }

  return PendingRegistration.findById(pendingId);
};

const mobileWorker = new Worker(
  "mobile-otp-queue",
  createMobileOtpHandler({
    sendMobileOTP: sendMobileOtp,
    findPending: findPendingMobileOtp,
  }),
  {
    connection: bullmqConnection,
    concurrency: 5,
  }
);

mobileWorker.on("completed", (job) => {
  console.log(`Mobile OTP job completed: ${job.id}`);
});

mobileWorker.on("failed", (job, error) => {
  console.error(`Mobile OTP job failed: ${job?.id}`, error.message);
});

mobileWorker.on("error", (error) => {
  console.error("Mobile OTP worker error:", error.message);
});

export default mobileWorker;
