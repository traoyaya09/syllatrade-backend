import express from "express";
import { registerUser, authUser, resetPassword } from "../controllers/authController.js";

const router = express.Router();

// Public authentication routes
router.post("/register", registerUser);       // Register new user
router.post("/login", authUser);             // Login
router.post("/reset-password", resetPassword); // Reset password

export default router;
