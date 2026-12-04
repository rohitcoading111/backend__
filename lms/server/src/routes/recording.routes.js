import express from "express";

import {
  startRecordingController,
} from "../controllers/liveRecording.controllers.js";

import { authMiddleware } from "../middleware/auth.middleware.js";

const router = express.Router();

router.post(
  "/:sessionId/start",
  authMiddleware,
  startRecordingController
);

export default router;