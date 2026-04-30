import express from "express";
import { createWebsite, listWebsites } from "../controllers/website.controller.js";
import authMiddleware from "../middleware/auth.middleware.js";

const router = express.Router();

router.post("/", authMiddleware, createWebsite);
router.get("/", authMiddleware, listWebsites);

export default router;
