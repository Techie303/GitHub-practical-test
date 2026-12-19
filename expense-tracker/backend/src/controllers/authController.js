import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import {
  sanitizeString,
  isValidEmail,
  isValidPassword,
} from "../utils/validators.js";
import { setAuthCookie, clearAuthCookie } from "../utils/authCookie.js";

function formatSafeUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    currency: user.currency,
    monthlyBudget: user.monthlyBudget,
  };
}

function createAuthToken(userId) {
  const jwtSecret = process.env.JWT_SECRET;
  if (!jwtSecret || jwtSecret.includes("replace_with_a_long_random_secret")) {
    throw new Error("JWT_SECRET is missing or still a placeholder.");
  }

  return jwt.sign({ userId: String(userId) }, jwtSecret, {
    algorithm: "HS256",
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });
}

// POST /api/auth/register
export async function registerUser(req, res) {
  const name = sanitizeString(req.body?.name, 80);
  const email = sanitizeString(req.body?.email, 160).toLowerCase();
  const password = req.body?.password;

  if (name.length < 2) {
    return res
      .status(400)
      .json({ message: "Name must be at least 2 characters long." });
  }

  if (!isValidEmail(email)) {
    return res
      .status(400)
      .json({ message: "Please provide a valid email address." });
  }

  if (!isValidPassword(password)) {
    return res
      .status(400)
      .json({ message: "Password must be between 8 and 128 characters long." });
  }

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    return res
      .status(409)
      .json({ message: "An account with this email already exists." });
  }

  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(password, salt);

  const user = await User.create({
    name,
    email,
    passwordHash,
  });

  const token = createAuthToken(user._id);
  setAuthCookie(res, token);

  res.status(201).json({
    message: "User registered successfully.",
    user: formatSafeUser(user),
  });
}

// POST /api/auth/login
export async function loginUser(req, res) {
  const email = sanitizeString(req.body?.email, 160).toLowerCase();
  const password = req.body?.password;

  if (!isValidEmail(email) || typeof password !== "string" || !password) {
    return res
      .status(400)
      .json({ message: "Please enter a valid email and password." });
  }

  // Explicitly select passwordHash because it is hidden by default on the schema
  const user = await User.findOne({ email }).select("+passwordHash");

  if (!user) {
    return res.status(401).json({ message: "Invalid email or password." });
  }

  const isPasswordMatch = await bcrypt.compare(password, user.passwordHash);
  if (!isPasswordMatch) {
    return res.status(401).json({ message: "Invalid email or password." });
  }

  const token = createAuthToken(user._id);
  setAuthCookie(res, token);

  res.json({
    message: "Login successful.",
    user: formatSafeUser(user),
  });
}

// POST /api/auth/logout
export async function logoutUser(_req, res) {
  clearAuthCookie(res);
  res.json({ message: "Logged out successfully." });
}

// GET /api/auth/me (protected)
export async function getCurrentUser(req, res) {
  res.json({
    user: formatSafeUser(req.user),
  });
}

// PUT /api/auth/me (protected)
export async function updateCurrentUser(req, res) {
  const allowedCurrencies = ["USD", "EUR", "GBP", "INR"];

  if (req.body?.name !== undefined) {
    const name = sanitizeString(req.body.name, 80);
    if (name.length < 2) {
      return res
        .status(400)
        .json({ message: "Name must be at least 2 characters long." });
    }
    req.user.name = name;
  }

  if (req.body?.currency !== undefined) {
    if (!allowedCurrencies.includes(req.body.currency)) {
      return res.status(400).json({ message: "Unsupported currency selected." });
    }
    req.user.currency = req.body.currency;
  }

  if (req.body?.monthlyBudget !== undefined) {
    const rawBudget = req.body.monthlyBudget;
    const budget =
      rawBudget === null || rawBudget === "" ? Number.NaN : Number(rawBudget);
    if (!Number.isFinite(budget) || budget < 0 || budget > 100000000) {
      return res
        .status(400)
        .json({ message: "Monthly budget must be a valid non-negative number." });
    }
    req.user.monthlyBudget = Math.round(budget * 100) / 100;
  }

  await req.user.save();

  res.json({
    message: "Settings saved successfully.",
    user: formatSafeUser(req.user),
  });
}
