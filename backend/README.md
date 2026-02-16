# Task Management Backend

A MERN stack task management application backend with TypeScript, Socket.io, and MySQL.

## Features

- ✅ JWT Authentication (Login/Logout)
- ✅ Role-Based Access Control (Admin/User)
- ✅ Task Management APIs
- ✅ User Management APIs (Admin only)
- ✅ Real-time notifications with Socket.io
- ✅ Global Error Handling
- ✅ Sequelize ORM with MySQL
- ✅ TypeScript with ES Modules
- ✅ Password Hashing with bcrypt

## Prerequisites

- Node.js (v18+)
- MySQL (v8+)
- npm or yarn

## Installation

1. Install dependencies:
```bash
npm install
```

2. Create a `.env` file in the backend directory (copy from `.env.example`):
```env
PORT=5000
NODE_ENV=development

JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=7d

DB_HOST=localhost
DB_PORT=3306
DB_NAME=task_management
DB_USER=root
DB_PASSWORD=your_password

FRONTEND_URL=http://localhost:3000
```

3. Create MySQL database:
```sql
CREATE DATABASE task_management;
```

4. Run seeders to create default users:
```bash
npm run seed
```

This will create:
- **Admin**: admin@example.com / admin123
- **User**: user@example.com / user123

## Running the Application

### Development
```bash
npm run dev
```

The server will run on `http://localhost:5000`



## API Endpoints

### Authentication

#### POST /api/auth/login
Login and get JWT token.

**Request:**
```json
{
  "email": "admin@example.com",
  "password": "admin123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "jwt_token_here",
    "user": {
      "id": 1,
      "email": "admin@example.com",
      "role": "admin"
    }
  }
}
```

#### POST /api/auth/logout
Logout user (requires authentication).

**Headers:** `Authorization: Bearer <token>`

**Response:**
```json
{
  "success": true,
  "message": "Logout successful"
}
```

### Tasks

#### POST /api/tasks (Admin only)
Create a new task.

**Headers:** `Authorization: Bearer <token>`

**Request:**
```json
{
  "title": "Complete project documentation",
  "assignedTo": 2
}
```

**Response:**
```json
{
  "success": true,
  "message": "Task created successfully",
  "data": {
    "id": 1,
    "title": "Complete project documentation",
    "status": "todo",
    "assignedTo": 2,
    "assignedUser": {
      "id": 2,
      "email": "user@example.com",
      "role": "user"
    },
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  }
}
```

#### GET /api/tasks
Get tasks.
- **Admin**: Gets all tasks
- **User**: Gets only assigned tasks

**Headers:** `Authorization: Bearer <token>`

**Response:**
```json
{
  "success": true,
  "message": "Tasks retrieved successfully",
  "data": [
    {
      "id": 1,
      "title": "Complete project documentation",
      "status": "todo",
      "assignedTo": 2,
      "assignedUser": {
        "id": 2,
        "email": "user@example.com",
        "role": "user"
      },
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z"
    }
  ]
}
```

#### PATCH /api/tasks/:id/status
Update task status (Assigned user only).

**Headers:** `Authorization: Bearer <token>`

**Request:**
```json
{
  "status": "in-progress"
}
```

**Valid statuses:** `todo`, `in-progress`, `done`

**Response:**
```json
{
  "success": true,
  "message": "Task status updated successfully",
  "data": {
    "id": 1,
    "title": "Complete project documentation",
    "status": "in-progress",
    "assignedTo": 2,
    "assignedUser": {
      "id": 2,
      "email": "user@example.com",
      "role": "user"
    },
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  }
}
```

### Users

#### GET /api/users (Admin only)
Get all users (excluding the current admin).

**Headers:** `Authorization: Bearer <token>`

**Response:**
```json
{
  "success": true,
  "message": "Users retrieved successfully",
  "data": [
    {
      "id": 2,
      "email": "user@example.com",
      "role": "user"
    }
  ]
}
```

## Socket.IO Events

### Client Connection
Connect with authentication token:
```javascript
const socket = io('http://localhost:5000', {
  auth: {
    token: 'your_jwt_token'
  }
});
```

### Server Events

#### task:assigned
Emitted when a task is assigned to a user.

**Payload:**
```json
{
  "message": "A new task has been assigned to you",
  "task": {
    "id": 1,
    "title": "Complete project documentation",
    "status": "todo",
    "assignedTo": 2
  }
}
```

## Error Handling

The application uses a global error handler that catches:
- Validation errors (Sequelize)
- Custom application errors
- Authentication/Authorization errors
- Database errors

All errors are returned in a consistent format:
```json
{
  "success": false,
  "message": "Error message"
}
```

For validation errors:
```json
{
  "success": false,
  "message": "Validation error",
  "errors": [
    {
      "field": "email",
      "message": "Email is required"
    }
  ]
}
```

## Security Features

- JWT-based authentication
- Password hashing with bcrypt (salt rounds: 10)
- Role-based access control (Admin/User)
- Protected routes with authentication middleware
- CORS enabled for frontend communication
- Input validation

## Database Models

### User Model
- `id` (Primary Key, Auto Increment)
- `email` (Unique, Required)
- `password` (Required, Hashed)
- `role` (Enum: 'admin' | 'user', Default: 'user')
- `createdAt`, `updatedAt` (Timestamps)

### Task Model
- `id` (Primary Key, Auto Increment)
- `title` (Required)
- `status` (Enum: 'todo' | 'in-progress' | 'done', Default: 'todo')
- `assignedTo` (Foreign Key to User)
- `createdAt`, `updatedAt` (Timestamps)

## Role-Based Access Control

### Admin Role
- Can create tasks
- Can assign tasks to any user
- Can view all tasks
- Can view all users (except themselves)
- Cannot update task status (unless assigned to them)

### User Role
- Can view only assigned tasks
- Can update status of assigned tasks
- Cannot create tasks
- Cannot view other users

