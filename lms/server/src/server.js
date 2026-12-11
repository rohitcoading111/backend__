import { initializeSocket } from "./sockets/socket.js";
import { createServer } from "node:http";

import app from "./app/app.js";
import db from "./config/db.js";
import emailWorker from "./workers/email.worker.js";
import mobileWorker from "./workers/mobile.worker.js";

const httpServer = createServer(app);

// Initialize Socket.IO
initializeSocket(httpServer);

// Database connection
db();

// Start server
const port = process.env.PORT || 3000;

httpServer.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});

const shutdown = async (signal) => {
  console.log(`${signal} received. Shutting down OTP workers.`);

  await Promise.all([emailWorker.close(), mobileWorker.close()]);

  httpServer.close(() => process.exit(0));
};

process.once("SIGINT", () => shutdown("SIGINT"));
process.once("SIGTERM", () => shutdown("SIGTERM"));