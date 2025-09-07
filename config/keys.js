export default {
  jwtSecret: process.env.JWT_SECRET,
  jwtExpire: process.env.JWT_EXPIRES_IN || "7d",
  port: process.env.PORT || 5000,
  mongoURI: process.env.MONGO_URI,
};
