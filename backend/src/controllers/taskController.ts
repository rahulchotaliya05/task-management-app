import { Request, Response } from 'express';
import Task, { TaskStatus } from '../models/Task.js';
import User, { UserRole } from '../models/User.js';
import { CustomError, asyncHandler } from '../middleware/errorHandler.js';
import { Server as SocketIOServer } from 'socket.io';

// Store io instance for emitting events
let io: SocketIOServer | null = null;

export const setSocketIO = (socketIO: SocketIOServer) => {
  io = socketIO;
};

// Create task (Admin only)
export const createTask = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const { title, assignedTo } = req.body;

  if (!title || !assignedTo) {
    throw new CustomError('Title and assignedTo are required', 400);
  }

  // Verify assigned user exists
  const assignedUser = await User.findByPk(assignedTo);

  if (!assignedUser) {
    throw new CustomError('Assigned user not found', 404);
  }

  // Create task
  const task = await Task.create({
    title,
    assignedTo,
    status: TaskStatus.TODO,
  });

  // Fetch task with assigned user details
  const taskWithUser = await Task.findByPk((task as any).id, {
    include: [
      {
        model: User,
        as: 'assignedUser',
        attributes: ['id', 'email', 'role'],
      },
    ],
  });

  // Emit socket event for real-time notification
  if (io && taskWithUser) {
    io.to(`user_${assignedTo}`).emit('task:assigned', {
      message: 'A new task has been assigned to you',
      task: {
        id: (taskWithUser as any).id,
        title: (taskWithUser as any).title,
        status: (taskWithUser as any).status,
        assignedTo: (taskWithUser as any).assignedTo,
      },
    });
  }

  res.status(201).json({
    success: true,
    message: 'Task created successfully',
    data: taskWithUser,
  });
});

// Get tasks (Admin gets all, User gets only assigned)
export const getTasks = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const user = req.user!;

  let tasks;

  if (user.role === UserRole.ADMIN) {
    // Admin gets all tasks
    tasks = await Task.findAll({
      include: [
        {
          model: User,
          as: 'assignedUser',
          attributes: ['id', 'email', 'role'],
        },
      ],
      order: [['createdAt', 'DESC']],
    });
  } else {
    // User gets only assigned tasks
    tasks = await Task.findAll({
      where: {
        assignedTo: user.id,
      },
      include: [
        {
          model: User,
          as: 'assignedUser',
          attributes: ['id', 'email', 'role'],
        },
      ],
      order: [['createdAt', 'DESC']],
    });
  }

  res.status(200).json({
    success: true,
    message: 'Tasks retrieved successfully',
    data: tasks,
  });
});

// Update task status (Assigned user or Admin)
export const updateTaskStatus = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;
  const { status } = req.body;
  const user = req.user!;

  if (!status || !Object.values(TaskStatus).includes(status as TaskStatus)) {
    throw new CustomError('Valid status is required (todo, in-progress, done)', 400);
  }

  // Find task with assigned user details
  const task = await Task.findByPk(id, {
    include: [
      {
        model: User,
        as: 'assignedUser',
        attributes: ['id', 'email', 'role'],
      },
    ],
  });

  if (!task) {
    throw new CustomError('Task not found', 404);
  }

  // Check if user is assigned to this task OR if user is admin
  if ((task as any).assignedTo !== user.id && user.role !== UserRole.ADMIN) {
    throw new CustomError('You can only update tasks assigned to you', 403);
  }

  // Update status
  (task as any).status = status as TaskStatus;
  await task.save();

  res.status(200).json({
    success: true,
    message: 'Task status updated successfully',
    data: task,
  });
});

