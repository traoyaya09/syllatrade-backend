import app from "./app.js";
import colors from "colors";
import config from "./config/config.js";

const PORT = process.env.PORT || config.app.port;

const server = app.listen(PORT, () => {
  console.log(
    `🚀 Server running in ${config.app.environment} mode on port ${PORT}`.cyan.bold
  );
});

// Graceful shutdown for Render or Heroku
process.on("SIGTERM", () => {
  console.log("🛑 SIGTERM received. Closing server...");
  server.close(() => {
    console.log("💤 Server closed.");
  });
});
