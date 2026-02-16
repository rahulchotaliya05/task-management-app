import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { loginLimiter } from '../middleware/rateLimiter.js';
import { login, logout } from '../controllers/authController.js';
import { validateRequest } from '../middleware/requestvalidate.js';

const router = Router();

// Apply stricter rate limiter to login (prevents brute force)
router.post('/login', validateRequest, loginLimiter, login);
router.post('/logout', validateRequest, authenticate, logout);

export default router;

