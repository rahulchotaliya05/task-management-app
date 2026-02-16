# Task Management Frontend

React + TypeScript frontend for Task Management application with role-based access control and real-time notifications.

## Features

- ✅ React 18 with TypeScript
- ✅ Redux Toolkit for state management
- ✅ Protected routes with authentication
- ✅ Role-based UI (Admin/User)
- ✅ Formik + Yup for form validation
- ✅ Socket.io client for real-time notifications
- ✅ Tailwind CSS for styling
- ✅ Centralized API client
- ✅ Custom reusable input component
- ✅ Logout functionality

## Prerequisites

- Node.js (v18+)
- npm or yarn
- Backend server running on `http://localhost:5000`

## Installation

1. Install dependencies:
```bash
npm install
```

2. Create a `.env` file in the frontend directory:
```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

## Running the Application

### Development
```bash
npm run dev
```

The application will be available at `http://localhost:3000`

### Product

## Features Overview

### Authentication
- Login page with email/password validation
- JWT token stored in localStorage
- Redux store for auth state management
- Protected routes (redirects to login if not authenticated)
- Logout functionality (API call + Redux cleanup)

### Role-Based UI
- **Admin View**:
  - Can create new tasks
  - Can assign tasks to users (dropdown with all users except admin)
  - Can view all tasks in the system
  - Can see "Assigned To" column in task table
  
- **User View**:
  - Can view only tasks assigned to them
  - Can update task status (todo → in-progress → done)
  - Cannot create tasks
  - Cannot see "Assigned To" column

### Real-time Notifications
- Socket.io integration for real-time task assignment notifications
- Automatic task list refresh when a new task is assigned
- Notification banner displays when task is assigned
- Socket connection established on login, disconnected on logout

### API Client
- Centralized API client (`src/utils/api.ts`)
- All API calls go through single file
- Automatic token injection via axios interceptors
- Error handling and 401 redirect to login
- Methods:
  - `login(email, password)` - User login
  - `logout()` - User logout
  - `getTasks()` - Get tasks (filtered by role)
  - `createTask(title, assignedTo)` - Create task (Admin only)
  - `updateTaskStatus(taskId, status)` - Update task status
  - `getUsers()` - Get all users (Admin only)

### Form Validation
- Formik for form state management
- Yup for schema validation
- CustomInput component for consistent form inputs
- Error messages displayed below inputs

## Demo Credentials

- **Admin**: admin@example.com / admin123
- **User**: user@example.com / user123

## API Integration

### Login Flow
1. User enters email/password
2. Formik validates input
3. API call to `/api/auth/login`
4. JWT token stored in localStorage
5. User data stored in Redux
6. Socket.io connection established
7. Redirect to `/tasks`

### Logout Flow
1. User clicks logout button
2. API call to `/api/auth/logout`
3. Redux state cleared
4. localStorage cleared
5. Socket.io disconnected
6. Redirect to `/login`

### Task Management Flow
1. **Admin creates task**:
   - Fills task title
   - Selects user from dropdown
   - Submits form
   - API call to `/api/tasks` (POST)
   - Task list refreshed
   - Socket event emitted to assigned user

2. **User updates status**:
   - Clicks status button (Mark as In Progress/Done)
   - API call to `/api/tasks/:id/status` (PATCH)
   - Task list refreshed

## Technologies Used

- **React 18** - UI library
- **TypeScript** - Type safety
- **Redux Toolkit** - State management
- **React Router v6** - Routing
- **Formik** - Form management
- **Yup** - Schema validation
- **Socket.io Client** - Real-time communication
- **Tailwind CSS** - Styling
- **Vite** - Build tool
- **Axios** - HTTP client

## Component Details

### CustomInput Component
Reusable input component that works with Formik:
- Accepts: `name`, `type`, `placeholder`, `label`, `value`, `onChange`, `onBlur`, `error`, `touched`
- Displays validation errors
- Consistent styling with Tailwind CSS

### ProtectedRoute Component
Route protection wrapper:
- Checks authentication status from Redux
- Redirects to `/login` if not authenticated
- Wraps protected routes

## Environment Variables

- `VITE_API_URL` - Backend API base URL (default: `http://localhost:5000/api`)
- `VITE_SOCKET_URL` - Socket.io server URL (default: `http://localhost:5000`)

## Development Notes

- All API calls are centralized in `src/utils/api.ts`
- Redux is used only for authentication state
- Socket.io connection is managed in `src/utils/socket.ts`
- Form validation uses Formik + Yup
- All forms use CustomInput component for consistency
- Role-based UI rendering in TaskList component

## License

ISC
