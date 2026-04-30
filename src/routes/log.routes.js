import express from "express";
import { getLogs } from "../controllers/log.controller.js";
import authMiddleware from "../middleware/auth.middleware.js";

const router = express.Router();

router.get("/:websiteId", authMiddleware, getLogs);

export default router;
