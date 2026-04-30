import express from "express";
import passport from "passport";
import { googleCallback, login, register, logout, getMe, verifyEmail } from "../controllers/auth.controller.js";
import authMiddleware from "../middleware/auth.middleware.js";
import { validateRegister, validateLogin } from "../validators/auth.validator.js";

const router = express.Router();

router.post("/register", validateRegister, register);
router.post("/login", validateLogin, login);
router.post("/logout", logout);
router.get("/verify-email", verifyEmail);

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

router.get("/me", authMiddleware, getMe);


export default router;
