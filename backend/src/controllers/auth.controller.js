import { generateToken } from "../services/jwt.service.js";

export function googleCallback(req, res) {
  const token = generateToken(req.user);

  res.cookie("token", token, {
    httpOnly: true,              // 🔒 can't be accessed via JS
    secure: true,                // required for HTTPS (false in local)
    sameSite: "None",            // required for cross-origin
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  });

  return res.redirect(`${process.env.FRONTEND_URL}/dashboard`);
}

export function me(req, res) {
  res.json({
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      avatar: req.user.avatar,
    },
  });
}
