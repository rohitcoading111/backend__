import IORedis from "ioredis";
import config from "./config.js";

const bullmqConnection = new IORedis(config.REDIS_URL,{
    maxRetriesPerRequest: null,
    enableReadyCheck:false,
});

bullmqConnection.on("connect", ()=>{
    console.log("BullMQ Redis connected");
});

bullmqConnection.on("error", (error) => {
  console.error("BullMQ Redis error:", error.message);
});


export default bullmqConnection;