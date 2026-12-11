import mongoose from "mongoose";

import db from "./config/db.js";
import bullmqConnection from "./config/bullmq.js";
import emailWorker from "./workers/email.worker.js";
import mobileWorker from "./workers/mobile.worker.js";

await db();

const shutdown = async (signal) => {
  console.log(`${signal} received. Shutting down OTP workers.`);

  await Promise.all([
    emailWorker.close(),
    mobileWorker.close(),
    bullmqConnection.quit(),
    mongoose.disconnect(),
  ]);

  process.exit(0);
};

process.once("SIGINT", () => shutdown("SIGINT"));
process.once("SIGTERM", () => shutdown("SIGTERM"));
