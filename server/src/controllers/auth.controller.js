import authService from '../services/auth.service.js';
import ApiResponse from '../utils/ApiResponse.js';

// POST /api/auth/register
export const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    const result = await authService.register({ name, email, password });
    const response = ApiResponse.created(result, 'Account created successfully.');
    res.status(response.statusCode).json(response);
  } catch (error) {
    next(error);
  }
};

// POST /api/auth/login
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const result = await authService.login(email, password);
    const response = ApiResponse.ok(result, 'Login successful.');
    res.status(response.statusCode).json(response);
  } catch (error) {
    next(error);
  }
};

// GET /api/auth/me
export const getMe = async (req, res, next) => {
  try {
    const user = await authService.getProfile(req.user._id);
    const response = ApiResponse.ok(user, 'Profile retrieved.');
    res.status(response.statusCode).json(response);
  } catch (error) {
    next(error);
  }
};

// POST /api/auth/logout
export const logout = async (req, res, next) => {
  try {
    const response = ApiResponse.ok(null, 'Logged out successfully.');
    res.status(response.statusCode).json(response);
  } catch (error) {
    next(error);
  }
};
