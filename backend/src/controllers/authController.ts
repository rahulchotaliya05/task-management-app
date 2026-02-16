import { Request, Response } from 'express';
import User from '../models/User.js';
import { comparePassword } from '../utils/bcrypt.js';
import { generateToken, verifyToken } from '../utils/jwt.js';
import { CustomError, asyncHandler } from '../middleware/errorHandler.js';

export const login = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const { email, password } = req.body;

  if (!email || !password) {
    throw new CustomError('Email and password are required', 400);
  }

  // Find user by email
  const user = await User.findOne({ where: { email } }) as any;

  if (!user) {
    throw new CustomError('Invalid email or password', 401);
  }

  // Verify password
  const isPasswordValid = await comparePassword(password, user.password);

  if (!isPasswordValid) {
    throw new CustomError('Invalid email or password', 401);
  }

  // Generate JWT token
  const token = generateToken({
    userId: user.id,
    email: user.email,
    role: user.role,
  });

  res.status(200).json({
    success: true,
    message: 'Login successful',
    data: {
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
      },
    },
  });
});

export const logout = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  // Since JWT is stateless, logout is primarily handled on the client side
  // This endpoint just confirms the logout action

  res.status(200).json({
    success: true,
    message: 'Logout successful',
  });
});