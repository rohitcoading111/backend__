import express from "express";

import {
  startRecordingController,
  egressWebhookController,
} from "../controllers/liveRecording.controllers.js";

import { authMiddleware } from "../middleware/auth.middleware.js";

const router = express.Router();

router.post("/webhook/egress", egressWebhookController);

router.post(
  "/:sessionId/start",
  authMiddleware,
  startRecordingController
);

export default router;