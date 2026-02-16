import { Request, Response } from 'express';
import { Op } from 'sequelize';
import User from '../models/User.js';
import { CustomError, asyncHandler } from '../middleware/errorHandler.js';

// Get all users (Admin only) - excluding the current admin
export const getUsers = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const currentUserId = req.user!.id;

  const users = await User.findAll({
    attributes: ['id', 'email', 'role'],
    where: {
      id: {
        [Op.ne]: currentUserId,
      },
    },
    order: [['createdAt', 'DESC']],
  });

  res.status(200).json({
    success: true,
    message: 'Users retrieved successfully',
    data: users,
  });
});

