import express from "express";
import protect from "../middleware/auth.middleware.js";
import { getLogs, getIncidents, getMetrics } from "../controllers/dashboard.controller.js";

const router = express.Router();

router.get("/logs/:monitorId", protect, getLogs);
router.get("/incidents/:monitorId", protect, getIncidents);
router.get("/metrics/:monitorId", protect, getMetrics);

export default router;
