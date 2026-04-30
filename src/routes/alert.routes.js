import express from "express";
import { getAlerts } from "../controllers/alert.controller.js";
import authMiddleware from "../middleware/auth.middleware.js";

const router = express.Router();

router.get("/:websiteId", authMiddleware, getAlerts);

export default router;
