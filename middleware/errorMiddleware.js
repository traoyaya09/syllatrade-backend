// server/middleware/validateMiddleware.js
import Joi from "joi";

/**
 * Generic request body validator middleware using Joi schema.
 * @param {Joi.Schema} schema - Joi validation schema
 * @returns {function} Express middleware
 */
export const validate = (schema) => (req, res, next) => {
  const { error, value } = schema.validate(req.body, {
    abortEarly: false,   // Report all validation errors
    allowUnknown: false, // Disallow unknown keys
    stripUnknown: true,  // Remove unknown keys automatically
  });

  if (error) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: error.details.map((detail) => ({
        field: detail.path.join("."),
        message: detail.message,
      })),
    });
  }

  req.body = value; // Assign sanitized values
  next();
};
export const notFound = (req, res, next) => {
  const error = new Error(`Not Found - ${req.originalUrl}`);
  res.status(404);
  next(error);
};

export const errorHandler = (err, req, res, next) => {
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  res.status(statusCode).json({
    message: err.message,
    stack: process.env.NODE_ENV === "production" ? null : err.stack,
  });
};

