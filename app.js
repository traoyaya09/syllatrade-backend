import express from "express";
import cors from "cors";
import morgan from "morgan";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import colors from "colors";
import config from "./config/config.js";
import connectDB from "./config/db.js";

// Import Routes
import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import transactionRoutes from "./routes/TransactionRoute.js";

const app = express();

// 🔌 Connect to Database
connectDB();

// 🛡 Middleware
app.use(helmet()); // Security headers
app.use(express.json()); // JSON parser
app.use(express.urlencoded({ extended: true })); // URL-encoded parser
app.use(cookieParser()); // Cookie parser

// 📜 Logging (only in development)
if (config.app.environment === "development") {
  app.use(morgan("dev"));
}

// 🌍 CORS Setup
const allowedOrigins = config.cors.allowedOrigins || ["http://localhost:3000"];

app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin) return callback(null, true); // allow non-browser requests
      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      } else {
        return callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  })
);

// Handle preflight OPTIONS requests

// 📌 API Routes
app.use("/api/auth", authRoutes);           // Auth routes
app.use("/api/users", userRoutes);          // User routes
app.use("/api/transactions", transactionRoutes); // Transaction routes

// 🩹 404 Handler
app.use((req, res, next) => {
  res.status(404).json({ success: false, message: "Route not found" });
});

// 💥 Global Error Handler
app.use((err, req, res, next) => {
  console.error(err.stack.red);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || "Server Error",
  });
});

export default app;
