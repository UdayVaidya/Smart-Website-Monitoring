import jwt from "jsonwebtoken";
import { Config } from "../config/config.js";

export function generateToken(user) {
  return jwt.sign(
    {
      userId: user._id.toString(),
      email: user.email,
    },
    Config.jwt.secret || "dev-only-secret-change-me",
    { expiresIn: Config.jwt.expiresIn || "7d" }
  );
}

export function verifyToken(token) {
  return jwt.verify(token, Config.jwt.secret || "dev-only-secret-change-me");
}

