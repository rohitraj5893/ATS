import User from '../models/User.model.js';
import ApiError from '../utils/ApiError.js';

const authService = {
  // Register new user — hash password, create, return JWT
  async register({ name, email, password }) {
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      throw ApiError.conflict('An account with this email already exists.');
    }

    const user = await User.create({ name, email: email.toLowerCase(), password });
    const token = user.generateAuthToken();
    return { user: user.toJSON(), token };
  },

  // Login — verify credentials, return JWT
  async login(email, password) {
    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user) throw ApiError.unauthorized('Invalid email or password.');

    const isValid = await user.comparePassword(password);
    if (!isValid) throw ApiError.unauthorized('Invalid email or password.');

    const token = user.generateAuthToken();
    return { user: user.toJSON(), token };
  },

  // Get user profile by ID
  async getProfile(userId) {
    const user = await User.findById(userId);
    if (!user) throw ApiError.notFound('User not found.');
    return user.toJSON();
  },
};

export default authService;
