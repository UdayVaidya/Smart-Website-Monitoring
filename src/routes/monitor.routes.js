import express from "express";
import protect from "../middleware/auth.middleware.js";
import { createMonitor, deleteMonitor } from "../controllers/monitor.controller.js";

const router = express.Router();

router.post("/", protect, createMonitor);
router.delete("/:id", protect, deleteMonitor);

export default router;
