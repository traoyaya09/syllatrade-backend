// server/controllers/userController.js
import asyncHandler from "express-async-handler";
import User from "../models/User.js";
import generateToken from "../utils/generateToken.js";

// Get user profile (self or by admin)
export const getUser = asyncHandler(async (req, res) => {
  const userId = req.params.id || req.user._id;
  const selectPassword = req.query.includePassword === "true" ? "+password" : "-password";
  const user = await User.findById(userId).select(selectPassword);

  if (!user) return res.status(404).json({ message: "User not found" });

  res.json({
    _id: user._id,
    name: user.name,
    phoneNumber: user.phoneNumber,
    email: user.email,
    avatar: user.avatar,
    role: user.role,
    token: req.params.id ? undefined : generateToken(user._id),
  });
});

// Update user (self or admin)
export const updateUser = asyncHandler(async (req, res) => {
  const userId = req.params.id || req.user._id;
  const user = await User.findById(userId).select("+password");

  if (!user) return res.status(404).json({ message: "User not found" });

  user.name = req.body.name || user.name;
  user.phoneNumber = req.body.phoneNumber || user.phoneNumber;
  user.email = req.body.email || user.email;
  user.avatar = req.body.avatar || user.avatar;
  if (req.body.password) user.password = req.body.password;

  // Only admin can update role
  if (req.body.role && req.user.role === "admin") {
    user.role = req.body.role;
  }

  const updatedUser = await user.save();
  res.json({
    _id: updatedUser._id,
    name: updatedUser.name,
    phoneNumber: updatedUser.phoneNumber,
    email: updatedUser.email,
    avatar: updatedUser.avatar,
    role: updatedUser.role,
    token: req.params.id ? undefined : generateToken(updatedUser._id),
  });
});

// Get all users (admin only)
// Get all users (admin only) with pagination, search, and filtering
export const getUsers = asyncHandler(async (req, res) => {
  const page = Number(req.query.page) || 1; // default to page 1
  const limit = Number(req.query.limit) || 20; // default 20 users per page
  const search = req.query.search || ""; // search query
  const role = req.query.role; // optional role filter

  const query = {
    $and: [
      {
        $or: [
          { name: { $regex: search, $options: "i" } },
          { email: { $regex: search, $options: "i" } },
        ],
      },
      role ? { role } : {}, // filter by role if provided
    ],
  };

  const total = await User.countDocuments(query);
  const users = await User.find(query)
    .select("-password") // exclude password
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);

  res.json({
    users,
    page,
    totalPages: Math.ceil(total / limit),
    totalUsers: total,
  });
});

// Disable a user (admin only)
export const disableUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: "User not found" });

  if (!user.isActive)
    return res.status(400).json({ message: "User is already disabled" });

  user.isActive = false;
  await user.save();
  res.json({ message: "User disabled successfully" });
});
