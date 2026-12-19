import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { AUTH_COOKIE_NAME } from "../utils/authCookie.js";

export async function requireAuth(req, res, next) {
  const token = req.cookies?.[AUTH_COOKIE_NAME];

  if (!token || typeof token !== "string") {
    return res.status(401).json({
      message: "Authentication required. Please log in.",
    });
  }

  const jwtSecret = process.env.JWT_SECRET;
  if (!jwtSecret || jwtSecret.includes("replace_with_a_long_random_secret")) {
    throw new Error("JWT_SECRET is not configured on the server.");
  }

  let payload;
  try {
    payload = jwt.verify(token, jwtSecret, { algorithms: ["HS256"] });
  } catch (err) {
    const message =
      err.name === "TokenExpiredError"
        ? "Your session has expired. Please log in again."
        : "Invalid authentication token. Please log in again.";
    return res.status(401).json({ message });
  }

  if (!payload?.userId) {
    return res.status(401).json({
      message: "Invalid authentication token. Please log in again.",
    });
  }

  const user = await User.findById(payload.userId);
  if (!user) {
    return res.status(401).json({
      message: "Account associated with this session no longer exists.",
    });
  }

  req.user = user;
  next();
}
