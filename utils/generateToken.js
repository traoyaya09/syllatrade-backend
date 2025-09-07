import jwt from "jsonwebtoken";

/**
 * Generates a JWT token for a user.
 * 
 * @param {Object} user - The user object (from database).
 * @param {string} user._id - The user's MongoDB ObjectId.
 * @param {string} user.email - The user's email.
 * @param {boolean} [user.isAdmin=false] - Whether the user has admin privileges.
 * @returns {string} - Signed JWT token.
 */
const generateToken = (user) => {
  return jwt.sign(
    {
      id: user._id,
      email: user.email,
      isAdmin: user.isAdmin || false,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: "30d", // Token expires in 30 days
    }
  );
};

export default generateToken;
