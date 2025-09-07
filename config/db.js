import mongoose from "mongoose";
import colors from "colors";
import config from "./config.js";

// Utility delay function
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

const connectDB = async () => {
  let retries = 0;
  const MAX_RETRIES = config.database.maxRetries;

  if (!config.database.mongoURI) {
    console.error("❌ MONGO_URI is not set. Exiting...".red.bold);
    process.exit(1);
  }

  while (retries < MAX_RETRIES) {
    try {
      await mongoose.connect(config.database.mongoURI);
      console.log(`✅ MongoDB Connected: ${mongoose.connection.host}`.cyan.underline);
      return; // success, exit the function
    } catch (error) {
      retries += 1;
      console.error(`❌ MongoDB connection failed: ${error.message}`.red.bold);

      if (retries < MAX_RETRIES) {
        console.warn(`🔁 Retrying in ${config.database.retryDelayMs / 1000} seconds (${retries}/${MAX_RETRIES})`.yellow);
        await delay(config.database.retryDelayMs);
      } else {
        console.error("🚨 Max retries reached. Exiting...".red.bold);
        process.exit(1);
      }
    }
  }
};

// Graceful shutdown
process.on("SIGINT", async () => {
  await mongoose.connection.close();
  console.log("🛑 MongoDB disconnected due to app termination".yellow);
  process.exit(0);
});

export default connectDB;
