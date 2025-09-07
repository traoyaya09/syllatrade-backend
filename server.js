// server/server.js
import app from "./app.js";
import colors from "colors";
import config from "./config/config.js";

const server = app.listen(config.app.port, () => {
  console.log(
    `🚀 Server running in ${config.app.environment} mode on port ${config.app.port}`.cyan.bold
  );
});

process.on("SIGTERM", () => {
  console.log("🛑 SIGTERM received. Closing server...");
  server.close(() => {
    console.log("💤 Server closed.");
  });
});
