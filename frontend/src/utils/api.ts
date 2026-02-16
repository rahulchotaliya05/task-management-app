import axios, { AxiosInstance, AxiosError } from 'axios';
import { LoginResponse, ApiResponse, Task } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

class ApiClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Request interceptor to add token
    this.client.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem('token');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor for error handling
    this.client.interceptors.response.use(
      (response) => response,
      (error: AxiosError) => {
        if (error.response?.status === 401) {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
    );
  }

  // Auth APIs
  async login(email: string, password: string): Promise<LoginResponse> {
    const response = await this.client.post<LoginResponse>('/auth/login', {
      email,
      password,
    });
    return response.data;
  }

  async logout(): Promise<ApiResponse<null>> {
    const response = await this.client.post<ApiResponse<null>>('/auth/logout');
    return response.data;
  }

  // Task APIs
  async getTasks(): Promise<ApiResponse<Task[]>> {
    const response = await this.client.get<ApiResponse<Task[]>>('/tasks');
    return response.data;
  }

  async createTask(title: string, assignedTo: number): Promise<ApiResponse<Task>> {
    const response = await this.client.post<ApiResponse<Task>>('/tasks', {
      title,
      assignedTo,
    });
    return response.data;
  }

  async updateTaskStatus(taskId: number, status: string): Promise<ApiResponse<Task>> {
    const response = await this.client.patch<ApiResponse<Task>>(
      `/tasks/${taskId}/status`,
      { status }
    );
    return response.data;
  }

  // Get all users (for admin to assign tasks)
  async getUsers(): Promise<ApiResponse<any[]>> {
    const response = await this.client.get<ApiResponse<any[]>>('/users');
    return response.data;
  }
}

export const apiClient = new ApiClient();

