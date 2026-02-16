import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth.js';
import { UserRole } from '../models/User.js';
import {
  createTask,
  getTasks,
  updateTaskStatus,
} from '../controllers/taskController.js';
import { validateRequest } from '../middleware/requestvalidate.js';

const router = Router();

// All task routes require authentication
router.use(authenticate);
router.use(validateRequest);
// Create task - Admin only
router.post('/', authorize(UserRole.ADMIN), createTask);

// Get tasks - Admin gets all, User gets only assigned
router.get('/', getTasks);

// Update task status - Assigned user only
router.patch('/:id/status', updateTaskStatus);

export default router;

