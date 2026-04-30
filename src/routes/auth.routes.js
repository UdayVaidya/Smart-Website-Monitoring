import express from "express";
import passport from "passport";
import { googleCallback, me } from "../controllers/auth.controller.js";
import authMiddleware from "../middleware/auth.middleware.js";

const router = express.Router();

router.get("/google", passport.authenticate("google", { scope: ["profile", "email"], session: false }));

router.get(
  "/google/callback",
  passport.authenticate("google", {
    session: false,
    failureRedirect: "/api/auth/google/failure",
  }),
  googleCallback
);

router.get("/google/failure", (_req, res) => {
  res.status(401).json({ message: "Google authentication failed" });
});

router.get("/me", authMiddleware, me);

export default router;
