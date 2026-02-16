export enum UserRole {
  ADMIN = 'admin',
  USER = 'user',
}

export enum TaskStatus {
  TODO = 'todo',
  IN_PROGRESS = 'in-progress',
  DONE = 'done',
}

export interface User {
  id: number;
  email: string;
  role: UserRole;
}

export interface Task {
  id: number;
  title: string;
  status: TaskStatus;
  assignedTo: number;
  createdAt: string;
  updatedAt: string;
  assignedUser?: User;
}

export interface LoginResponse {
  success: boolean;
  message: string;
  data: {
    token: string;
    user: User;
  };
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

