import Joi from "joi";

/**
 * Generic request body validator middleware using Joi schema.
 * @param {Joi.Schema} schema - Joi validation schema
 * @returns {function} Express middleware
 */
export const validate = (schema) => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body, {
      abortEarly: false,    // report all errors, not just the first
      allowUnknown: false,   // disallow unknown keys
      stripUnknown: true,    // remove unknown keys automatically
    });

    if (error) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        details: error.details.map((detail) => detail.message),
      });
    }

    req.body = value; // assign sanitized values
    next();
  };
};
