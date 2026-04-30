import { generateToken } from "../services/jwt.service.js";

export function googleCallback(req, res) {
  const token = generateToken(req.user);
  const user = {
    id: req.user._id,
    name: req.user.name,
    email: req.user.email,
    avatar: req.user.avatar,
  };

  if (process.env.FRONTEND_URL) {
    const url = new URL("/auth/callback", process.env.FRONTEND_URL);
    url.searchParams.set("token", token);
    return res.redirect(url.toString());
  }

  res.json({ token, user });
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
