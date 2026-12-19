import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import { connectDatabase } from "./config/db.js";
import { seedDefaultCategories } from "./utils/seedCategories.js";
import authRoutes from "./routes/authRoutes.js";
import categoryRoutes from "./routes/categoryRoutes.js";
import transactionRoutes from "./routes/transactionRoutes.js";
import { notFoundHandler, errorHandler } from "./middleware/errorMiddleware.js";

// Load backend/.env locally (on Render, environment variables are injected directly)
const currentDir = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(currentDir, "../.env") });

const app = express();
const PORT = process.env.PORT || 5001;
const isProduction = process.env.NODE_ENV === "production";

// Allow one or multiple comma-separated frontend origins (trailing slashes stripped)
const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim().replace(/\/+$/, ""))
  .filter(Boolean);

if (isProduction) {
  // Trust Render's reverse proxy so Secure cookies and rate limits use real client HTTPS/IP
  app.set("trust proxy", 1);
}

// Security, strict CORS allowlist (with credentials for HTTP-only cookies), and parsing
app.use(helmet());
app.use(
  cors({
    origin(origin, callback) {
      // Allow server-to-server requests or same-origin tools without an Origin header
      if (!origin) return callback(null, true);
      const normalized = origin.replace(/\/+$/, "");
      if (allowedOrigins.includes(normalized)) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  })
);
app.use(express.json({ limit: "100kb" }));
app.use(cookieParser());

// Public health check route (used by Render health checks)
app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    message: "Expense Tracker backend is running.",
  });
});

// Application routes
app.use("/api/auth", authRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/transactions", transactionRoutes);

// 404 and centralized error handling
app.use(notFoundHandler);
app.use(errorHandler);

async function startServer() {
  if (
    !process.env.JWT_SECRET ||
    process.env.JWT_SECRET.includes("replace_with_a_long_random_secret") ||
    process.env.JWT_SECRET.length < 32
  ) {
    throw new Error(
      "JWT_SECRET must be set to a strong random value (at least 32 characters) in environment variables."
    );
  }

  await connectDatabase();
  await seedDefaultCategories();

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT} (${isProduction ? "production" : "development"})`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err.message);
  process.exit(1);
});
