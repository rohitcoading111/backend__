import express from "express";

import {
  getAllSoftwarePackagesController,
  createPackageRequestController,
  getAllPackageRequestsController,
} from "../controllers/softwarePackage.controller.js";

import { createPackageRequestValidator } from "../validators/softwarePackage.validator.js";

import { authMiddleware } from "../middleware/auth.middleware.js";
import { roleMiddleware } from "../middleware/role.middleware.js";

const router = express.Router();

// Public: Get all active software packages
router.get("/", getAllSoftwarePackagesController);

// Public: Submit predefined package request
router.post(
  "/request",
  createPackageRequestValidator,
  createPackageRequestController
);

// Admin & Super Admin: Get predefined package requests
router.get(
  "/requests",
  authMiddleware,
  roleMiddleware("ADMIN", "SUPER_ADMIN"),
  getAllPackageRequestsController
);

export default router;