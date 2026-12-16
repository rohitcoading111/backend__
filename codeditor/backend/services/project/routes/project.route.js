import express from "express";
import {
    createProject,
    getProject,
    getProjectbyId,
    getStarred,
    toggleStar,
    deleteProject
} from "../controllers/project.controller.js";

const router = express.Router();

router.post("/", createProject);
router.get("/", getProject);
router.get("/starred", getStarred); 
router.get("/:id", getProjectbyId);
router.patch("/:id", toggleStar);
router.delete("/:id", deleteProject);

export default router;
