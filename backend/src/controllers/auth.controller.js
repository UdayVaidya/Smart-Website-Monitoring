import User from "../models/User.js";
import { Config } from "../config/config.js";
import { sendMail } from "../services/mail.service.js";
import { verificationEmail } from "../template/email.template.js";
import { generateToken, verifyToken } from "../services/jwt.service.js";


const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: Config.env === "production",
  sameSite: Config.env === "production" ? "none" : "lax",
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
};

const setTokenCookie = (res, token) => {
  res.cookie("token", token, COOKIE_OPTIONS);
};

export async function googleCallback(req, res) {
  try {
    const { id, displayName, emails, photos } = req.user;
    const email = emails[0].value;
    const avatar = photos?.[0]?.value;

    let user = await User.findOne({
      $or: [{ email }, { googleId: id }],
    });

    if (!user) {
      user = await User.create({
        name: displayName,
        email,
        googleId: id,
        avatar,
        isVerified: true,
      });
    } else {
      // Update googleId or avatar if missing
      if (!user.googleId || !user.avatar) {
        user.googleId = user.googleId || id;
        user.avatar = user.avatar || avatar;
        await user.save();
      }
    }

    const token = generateToken(user);
    setTokenCookie(res, token);

    const redirectUrl = Config.env === "development"
      ? "http://localhost:5173"
      : Config.frontendUrl;

    res.redirect(redirectUrl);
  } catch (error) {
    console.error("Google Auth Error:", error);
    res.status(500).json({ message: "Error logging in user", error: error.message });
  }
}

export async function register(req, res) {
  const { name, email, password } = req.body;

  try {
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    const user = await User.create({ name, email, password, isVerified: false });
    const verificationToken = generateToken(user);

    // Send verification email  
    try {
      await sendMail({
        to: email,
        subject: "Verify your email - Smart Website Monitoring",
        html: verificationEmail({ name, token: verificationToken }),
      });

      res.status(201).json({
        message: "Registration successful. Please check your email to verify your account.",
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          avatar: user.avatar,
        },
      });
    } catch (mailError) {
      console.error("Failed to send verification email:", mailError.message);
      res.status(201).json({
        message: "Registration successful, but we couldn't send the verification email. Please contact support.",
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          avatar: user.avatar,
        },
      });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}

export async function login(req, res) {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email }).select("+password");
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    if (!user.isVerified) {
      return res.status(403).json({ message: "Please verify your email before logging in" });
    }

    const token = generateToken(user);
    setTokenCookie(res, token);

    res.status(200).json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}

export function logout(req, res) {
  res.clearCookie("token", COOKIE_OPTIONS);
  res.status(200).json({ message: "Logged out successfully" });
}

export async function getMe(req, res) {
  try {
    const user = await User.findById(req.user.id || req.user._id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.status(200).json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}

export async function verifyEmail(req, res) {
  const { token } = req.query;

  try {
    const decoded = verifyToken(token);
    const user = await User.findById(decoded.userId);

    if (!user) {
      return res.status(400).json({ message: "Invalid or expired verification token" });
    }

    if (user.isVerified) {
      return res.status(200).json({ message: "Email already verified" });
    }

    user.isVerified = true;
    await user.save();

    const jwtToken = generateToken(user);
    setTokenCookie(res, jwtToken);

    res.status(200).json({
      message: "Email verified successfully",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}
