// server/utils/logger.js
import { createLogger, format, transports } from "winston";

const { combine, timestamp, printf, colorize, errors } = format;

// Custom log format
const logFormat = printf(({ level, message, timestamp, stack }) => {
  return `${timestamp} [${level}]: ${stack || message}`;
});

const logger = createLogger({
  level: process.env.NODE_ENV === "production" ? "info" : "debug",
  format: combine(
    colorize(), // Colorize logs (for console)
    timestamp({ format: "YYYY-MM-DD :ss" }),
    errors({ stack: true }), // to log error stack traces
    logFormat
  ),
  transports: [
    new transports.Console(), // Always log to console
    // You can add file transports for production logs here:
    // new transports.File({ filename: 'logs/error.log', level: 'error' }),
    // new transports.File({ filename: 'logs/combined.log' }),
  ],
  exitOnError: false, // do not exit on handled exceptions
});

export default logger;
