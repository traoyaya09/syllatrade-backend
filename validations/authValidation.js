import Joi from "joi";

const phonePattern = /^\+?[1-9]\d{1,14}$/; // E.164 format, optional leading '+'

// Request OTP validation (still phone number only)
export const requestOtpSchema = Joi.object({
  phoneNumber: Joi.string()
    .pattern(phonePattern)
    .required()
    .messages({
      "string.empty": "Phone number is required",
      "string.pattern.base": "Phone number must be in valid E.164 format",
    }),
});

// Register user validation (phone number or email optional)
export const registerUserSchema = Joi.object({
  name: Joi.string()
    .min(3)
    .max(50)
    .required()
    .messages({
      "string.empty": "Name is required",
      "string.min": "Name must be at least 3 characters",
      "string.max": "Name can be at most 50 characters",
    }),
  phoneNumber: Joi.string()
    .pattern(phonePattern)
    .allow(null, "")
    .optional()
    .messages({
      "string.pattern.base": "Phone number must be in valid E.164 format",
    }),
  email: Joi.string()
    .email({ tlds: { allow: false } })
    .allow(null, "")
    .optional()
    .messages({
      "string.email": "Email must be a valid email address",
    }),
  password: Joi.string()
    .min(6)
    .required()
    .messages({
      "string.empty": "Password is required",
      "string.min": "Password must be at least 6 characters",
    }),
  avatar: Joi.string()
    .uri()
    .allow(null, "")
    .optional()
    .messages({
      "string.uri": "Avatar must be a valid URL",
    }),
})
  .or("phoneNumber", "email") // Require at least one contact method
  .messages({
    "object.missing": "Either phone number or email is required",
  });

// Login validation (phone number or email required)
export const loginUserSchema = Joi.object({
  phoneNumber: Joi.string()
    .pattern(phonePattern)
    .messages({
      "string.pattern.base": "Phone number must be in valid E.164 format",
    }),
  email: Joi.string()
    .email({ tlds: { allow: false } })
    .messages({
      "string.email": "Email must be a valid email address",
    }),
  password: Joi.string()
    .required()
    .messages({
      "string.empty": "Password is required",
    }),
})
  .or("phoneNumber", "email")
  .messages({
    "object.missing": "Either phone number or email is required",
  });

// Update user validation
export const updateUserSchema = Joi.object({
  name: Joi.string()
    .min(3)
    .max(50)
    .optional()
    .messages({
      "string.min": "Name must be at least 3 characters",
      "string.max": "Name can be at most 50 characters",
    }),
  phoneNumber: Joi.string()
    .pattern(phonePattern)
    .optional()
    .messages({
      "string.pattern.base": "Phone number must be in valid E.164 format",
    }),
  email: Joi.string()
    .email({ tlds: { allow: false } })
    .allow(null, "")
    .optional()
    .messages({
      "string.email": "Email must be a valid email address",
    }),
  password: Joi.string()
    .min(6)
    .optional()
    .messages({
      "string.min": "Password must be at least 6 characters",
    }),
  avatar: Joi.string()
    .uri()
    .allow(null, "")
    .optional()
    .messages({
      "string.uri": "Avatar must be a valid URL",
    }),
});
