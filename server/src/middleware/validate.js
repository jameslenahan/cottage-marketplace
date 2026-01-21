import { validationResult } from 'express-validator';

/**
 * Validation middleware - checks express-validator results
 */
export const validate = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      error: 'Validation failed',
      details: errors.array().map((err) => ({
        field: err.path,
        message: err.msg,
      })),
    });
  }

  next();
};

/**
 * Common validation schemas
 */
export const schemas = {
  // Pagination
  pagination: {
    page: { optional: true, isInt: { options: { min: 1 } }, toInt: true },
    limit: { optional: true, isInt: { options: { min: 1, max: 100 } }, toInt: true },
  },

  // UUID validation
  uuid: {
    isUUID: { errorMessage: 'Invalid ID format' },
  },

  // Email validation
  email: {
    isEmail: { errorMessage: 'Invalid email address' },
    normalizeEmail: true,
  },

  // Password validation
  password: {
    isLength: {
      options: { min: 8 },
      errorMessage: 'Password must be at least 8 characters',
    },
  },

  // Price validation
  price: {
    isFloat: {
      options: { min: 0 },
      errorMessage: 'Price must be a positive number',
    },
    toFloat: true,
  },

  // Rating validation
  rating: {
    isInt: {
      options: { min: 1, max: 5 },
      errorMessage: 'Rating must be between 1 and 5',
    },
    toInt: true,
  },

  // State code validation
  stateCode: {
    isLength: {
      options: { min: 2, max: 2 },
      errorMessage: 'State must be a 2-letter code',
    },
    isAlpha: { errorMessage: 'State must contain only letters' },
    toUpperCase: true,
  },

  // Industry validation
  industry: {
    isIn: {
      options: [['food', 'candles', 'bath_body', 'textiles', 'woodworking', 'art', 'plants']],
      errorMessage: 'Invalid industry',
    },
  },
};

export default validate;
