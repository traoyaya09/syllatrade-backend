import asyncHandler from "express-async-handler";
import User from "../models/User.js";
import generateToken from "../utils/generateToken.js";

/**
 * @desc Register new user
 * @route POST /api/auth/register
 * @access Public
 */
const registerUser = asyncHandler(async (req, res) => {
  const { name, phoneNumber, password, email, avatar, role } = req.body;

  if (!name || !phoneNumber || !password) {
    res.status(400);
    throw new Error("Name, phone number, and password are required");
  }

  const existingUser = await User.findOne({ phoneNumber });
  if (existingUser) {
    res.status(400);
    throw new Error("User with this phone number already exists");
  }

  const user = await User.create({
    name,
    phoneNumber,
    email,
    password,
    avatar,
    role: role || "user",
  });

  if (user) {
    res.status(201).json({
      _id: user._id,
      name: user.name,
      phoneNumber: user.phoneNumber,
      email: user.email || null,
      avatar: user.avatar,
      role: user.role,
      token: generateToken(user._id),
    });
  } else {
    res.status(400);
    throw new Error("Invalid user data");
  }
});

/**
 * @desc Authenticate user & get token
 * @route POST /api/auth/login
 * @access Public
 */
const authUser = asyncHandler(async (req, res) => {
  const { identifier, password } = req.body;

  if (!identifier || !password) {
    res.status(400);
    throw new Error("Phone number/email and password are required");
  }

  const user = await User.findOne({
    $or: [{ phoneNumber: identifier }, { email: identifier }],
  }).select("+password");

  if (user && (await user.matchPassword(password))) {
    res.json({
      _id: user._id,
      name: user.name,
      phoneNumber: user.phoneNumber || null,
      email: user.email || null,
      avatar: user.avatar,
      role: user.role,
      token: generateToken(user._id),
    });
  } else {
    res.status(401);
    throw new Error("Invalid phone number/email or password");
  }
});

/**
 * @desc Reset user password
 * @route POST /api/auth/reset-password
 * @access Public
 */
const resetPassword = asyncHandler(async (req, res) => {
  const { identifier, newPassword } = req.body;

  if (!identifier || !newPassword) {
    res.status(400);
    throw new Error("Phone number/email and new password are required");
  }

  const user = await User.findOne({
    $or: [{ phoneNumber: identifier }, { email: identifier }],
  }).select("+password");

  if (!user) {
    res.status(404);
    throw new Error("User not found");
  }

  user.password = newPassword;
  await user.save();

  res.json({ message: "Password reset successful" });
});

export { registerUser, authUser, resetPassword };
