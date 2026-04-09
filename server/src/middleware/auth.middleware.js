import jwt from 'jsonwebtoken';
import env from '../config/env.js';
import User from '../models/User.model.js';
import ApiError from '../utils/ApiError.js';

// Protect routes — requires valid JWT
export const protect = async (req, res, next) => {
  try {
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }
    if (!token) {
      throw ApiError.unauthorized('Access denied. No token provided.');
    }

    const decoded = jwt.verify(token, env.JWT_SECRET);
    const user = await User.findById(decoded.id);
    if (!user) {
      throw ApiError.unauthorized('User belonging to this token no longer exists.');
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') return next(ApiError.unauthorized('Invalid token.'));
    if (error.name === 'TokenExpiredError') return next(ApiError.unauthorized('Token expired. Please log in again.'));
    next(error);
  }
};

// Role-based authorization — use after protect middleware
export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(ApiError.forbidden(`Role '${req.user.role}' is not authorized.`));
    }
    next();
  };
};
