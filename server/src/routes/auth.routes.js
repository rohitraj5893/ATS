import { Router } from 'express';
import { register, login, getMe, logout } from '../controllers/auth.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import { validateRequired, validateEmail, validatePassword } from '../middleware/validate.middleware.js';

const router = Router();

router.post('/register', validateRequired('name', 'email', 'password'), validateEmail, validatePassword, register);
router.post('/login', validateRequired('email', 'password'), validateEmail, login);
router.get('/me', protect, getMe);
router.post('/logout', protect, logout);

export default router;
