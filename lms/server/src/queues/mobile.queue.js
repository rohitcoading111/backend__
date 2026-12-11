import { Queue } from "bullmq";
import bullmqConnection from "../config/bullmq.js";

const mobileQueue = new Queue("mobile-otp-queue", {
  connection: bullmqConnection,

  defaultJobOptions: {
    attempts: 1,

    backoff: {
      type: "exponential",
      delay: 2000,
    },

    removeOnComplete: {
      age: 3600,
      count: 1000,
    },

    removeOnFail: {
      age: 24 * 3600,
    },
  },
});

export default mobileQueue;
