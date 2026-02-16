import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth.js';
import { UserRole } from '../models/User.js';
import { getUsers } from '../controllers/userController.js';
import { validateRequest } from '../middleware/requestvalidate.js';

const router = Router();

// All user routes require authentication
router.use(authenticate);
router.use(validateRequest);

// Get all users - Admin only
router.get('/', authorize(UserRole.ADMIN), getUsers);

export default router;

