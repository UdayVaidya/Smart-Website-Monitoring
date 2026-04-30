import express from "express";
import { getSummary } from "../controllers/summary.controller.js";
import protect from "../middleware/auth.middleware.js";

const router = express.Router();

router.get("/:monitorId", protect, getSummary);

export default router;
