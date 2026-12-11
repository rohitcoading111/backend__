import { Worker } from "bullmq";
import bullmqconnection from "../config/bullmq.js";

const emailWorker = new Worker(
    "email-queue",

    async (job) => {
        console.log(`Processing email job : $${job.name}`);

        switch (job.name) {
            case "send-otp":
                console.log("Processing otp email");
                break;


            default:
             throw new Error(`Unknown email job: ${job.name}`);
        }  
    },
    {
        connection: bullmqconnection,
        concurrency : 5,
    }
);

emailWorker.on("completed", (job)=> {
    console.log(`Email job completed: ${job.id}`);
})


emailWorker.on("failed", (job, error) => {
  console.error(`Email job failed: ${job?.id}`, error.message);
});


emailWorker.on("error", (error) => {
  console.error("Email worker error:", error.message);
});


export default emailWorker;