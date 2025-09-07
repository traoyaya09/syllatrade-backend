import dotenv from "dotenv";
dotenv.config();

const config = {
  app: {
    name: "transfer",
    port: process.env.PORT || 8080,
    environment: process.env.NODE_ENV || "development",
    baseURL: process.env.BASE_URL || `http://localhost:${process.env.PORT || 8080}`,
  },

  database: {
    mongoURI: process.env.MONGO_URI || "",
    maxRetries: 5,
    retryDelayMs: 5000,
  },

  jwt: {
    secret: process.env.JWT_SECRET || "default_secret",
    expiresIn: process.env.JWT_EXPIRES_IN || "1d",
    refreshSecret: process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET || "default_refresh_secret",
  },

  cors: {
    allowedOrigins: [
      "http://localhost:3000",
      "https://syllatrade.co",
      "https://www.syllatrade.co",
      "https://syllatrade-frontend.vercel.app",
    ],
  },

  logging: {
    level: process.env.LOG_LEVEL || "info",
  },

  security: {
    rateLimit: {
      windowMs: 15 * 60 * 1000, // 15 min
      maxRequests: 100,
    },
  },
};

export default config;
