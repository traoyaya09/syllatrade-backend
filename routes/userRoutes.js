import express from "express";
import {
  getUser,
  updateUser,
  getUsers,
  disableUser,
} from "../controllers/userController.js";
import { protect, admin } from "../middleware/authMiddleware.js";

const router = express.Router();

// ------------- User Profile (authenticated user) -------------
router
  .route("/profile")
  .get(protect, getUser)      // Get own profile
  .put(protect, updateUser);  // Update own profile

// ------------- Admin Management -------------
router.route("/")
  .get(protect, admin, getUsers);              // Get all users

router.route("/:id")
  .get(protect, admin, getUser)               // Get a user by ID
  .put(protect, admin, updateUser);           // Update user by ID

router.route("/:id/disable")
  .patch(protect, admin, disableUser);        // Disable user

export default router;
