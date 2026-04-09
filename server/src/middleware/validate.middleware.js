import ApiError from '../utils/ApiError.js';

// Validate required fields exist in request body
export const validateRequired = (...fields) => {
  return (req, res, next) => {
    const missing = fields.filter((f) => {
      const val = req.body[f];
      return val === undefined || val === null || val === '';
    });
    if (missing.length > 0) {
      return next(ApiError.badRequest(`Missing required fields: ${missing.join(', ')}`));
    }
    next();
  };
};

// Validate email format
export const validateEmail = (req, res, next) => {
  const { email } = req.body;
  if (email) {
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      return next(ApiError.badRequest('Please provide a valid email address.'));
    }
    req.body.email = email.toLowerCase().trim();
  }
  next();
};

// Validate password length
export const validatePassword = (req, res, next) => {
  const { password } = req.body;
  if (password && password.length < 6) {
    return next(ApiError.badRequest('Password must be at least 6 characters.'));
  }
  next();
};

// Validate MongoDB ObjectId format
export const validateObjectId = (paramName) => {
  return (req, res, next) => {
    const id = req.params[paramName];
    if (id && !/^[0-9a-fA-F]{24}$/.test(id)) {
      return next(ApiError.badRequest(`Invalid ${paramName} format.`));
    }
    next();
  };
};
