import express from "express";

import {
  getInterviewCategoriesController,
  createInterviewCategoryController,
  createInterviewQuestionController,
  deleteInterviewQuestionController,
  getAllInterviewQuestionsController,
  getSingleQuestionController,
  markQuestionCompletedController,
  getMyInterviewProgressController,
} from "../controllers/interviewQuestion.controller.js";

import { superAdminMiddleware } from "../middleware/superAdmin.middleware.js";
import { authMiddleware } from "../middleware/auth.middleware.js";
import { createInterviewQuestionValidator } from "../validators/interviewQuestion.validator.js";
import { createInterviewCategoryValidator } from "../validators/interviewCategory.validator.js";

const router = express.Router();

// Public Read Routes
router.get("/questions", getAllInterviewQuestionsController);
router.get("/questions/:questionId", getSingleQuestionController);

// Protected Admin Question Routes
router.get(
  "/categories",
  authMiddleware,
  superAdminMiddleware,
  getInterviewCategoriesController
);

router.post(
  "/categories",
  authMiddleware,
  superAdminMiddleware,
  createInterviewCategoryValidator,
  createInterviewCategoryController
);

router.post(
  "/questions",
  authMiddleware,
  superAdminMiddleware,
  createInterviewQuestionValidator,
  createInterviewQuestionController
);

router.delete(
  "/questions/:questionId",
  authMiddleware,
  superAdminMiddleware,
  deleteInterviewQuestionController
);

// User Progress Routes (Authenticated Users Only)
router.post(
  "/questions/:questionId/complete",
  authMiddleware,
  markQuestionCompletedController
);

router.get(
  "/progress",
  authMiddleware,
  getMyInterviewProgressController
);

router.get("/questions", getAllInterviewQuestionsController);

router.get("/questions/:questionId", getSingleQuestionController);

export default router;