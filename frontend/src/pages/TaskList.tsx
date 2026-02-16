import { useEffect, useState } from 'react';
import { Formik, Form } from 'formik';
import * as Yup from 'yup';
import { useAppDispatch, useAppSelector } from '../hooks/redux';
import { logout } from '../store/slices/authSlice';
import { apiClient } from '../utils/api';
import { initializeSocket, disconnectSocket, getSocket } from '../utils/socket';
import { Task, TaskStatus, UserRole } from '../types';
import CustomInput from '../components/CustomInput';

const taskSchema = Yup.object().shape({
  title: Yup.string().required('Task title is required'),
  assignedTo: Yup.number().required('Please select a user'),
});

const TaskList: React.FC = () => {
  const { user, token } = useAppSelector((state) => state.auth);
  const dispatch = useAppDispatch();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');
  const [notification, setNotification] = useState<string>('');

  const isAdmin = user?.role === UserRole.ADMIN;

  useEffect(() => {
    fetchTasks();
    if (isAdmin) {
      fetchUsers();
    }
    if (token) {
      initializeSocket(token);
      const socket = getSocket();
      if (socket) {
        socket.on('task:assigned', (data: any) => {
          setNotification(`New task assigned: ${data.task.title}`);
          fetchTasks();
          setTimeout(() => setNotification(''), 5000);
        });
      }
    }

    return () => {
      disconnectSocket();
    };
  }, [token, isAdmin]);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const response = await apiClient.getTasks();
      if (response.success) {
        setTasks(response.data);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch tasks');
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      // Note: You may need to create a GET /users endpoint in backend
      // For now, we'll use a mock or handle it differently
      const response = await apiClient.getUsers();
      setUsers(response.data);
    } catch (err) {
      console.error('Failed to fetch users');
    }
  };

  const handleCreateTask = async (values: { title: string; assignedTo: number }) => {
    try {
      console.log("values", values)
      setError('');
      const response = await apiClient.createTask(values.title, values.assignedTo);
      if (response.success) {
        await fetchTasks();
        // Reset form
        return true;
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create task');
      return false;
    }
  };

  const handleUpdateStatus = async (taskId: number, status: TaskStatus) => {
    try {
      setError('');
      const response = await apiClient.updateTaskStatus(taskId, status);
      if (response.success) {
        await fetchTasks();
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to update task status');
    }
  };

  const handleLogout = async () => {
    try {
      await apiClient.logout();
    } catch (error) {
      console.error('Logout API error:', error);
    } finally {
      dispatch(logout());
      disconnectSocket();
    }
  };

  const getStatusColor = (status: TaskStatus) => {
    switch (status) {
      case TaskStatus.TODO:
        return 'bg-gray-200 text-gray-800';
      case TaskStatus.IN_PROGRESS:
        return 'bg-yellow-200 text-yellow-800';
      case TaskStatus.DONE:
        return 'bg-green-200 text-green-800';
      default:
        return 'bg-gray-200 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">Loading tasks...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Task Management</h1>
            <p className="text-gray-600 mt-1">
              Welcome, {user?.email} ({user?.role})
            </p>
          </div>
          <button
            onClick={handleLogout}
            className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
          >
            Logout
          </button>
        </div>

        {notification && (
          <div className="mb-4 bg-blue-100 border border-blue-400 text-blue-700 px-4 py-3 rounded">
            {notification}
          </div>
        )}

        {error && (
          <div className="mb-4 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
            {error}
          </div>
        )}

        {isAdmin && (
          <div className="bg-white shadow rounded-lg p-6 mb-6">
            <h2 className="text-xl font-semibold mb-4">Create New Task</h2>
            <Formik
              initialValues={{ title: '', assignedTo: 0 }}
              validationSchema={taskSchema}
              onSubmit={async (values, { resetForm }) => {
                const success = await handleCreateTask(values);
                if (success) {
                  resetForm();
                }
              }}
            >
              {({ isSubmitting, values, setFieldValue, errors, touched, handleChange, handleBlur }) => (
                <Form>
                  <CustomInput
                    name="title"
                    label="Task Title"
                    placeholder="Enter task title"
                    value={values.title}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    error={errors.title}
                    touched={touched.title}
                  />
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Assign To
                    </label>
                    <select
                      value={values.assignedTo}
                      onChange={(e) => {

                        setFieldValue('assignedTo', parseInt(e.target.value))
                      }
                      }
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value={0}>Select a user</option>
                      {users.map((user) => (
                        <option key={user.id} value={user.id}>
                          {user.email} ({user.role})
                        </option>
                      ))}
                    </select>
                  </div>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
                  >
                    {isSubmitting ? 'Creating...' : 'Create Task'}
                  </button>
                </Form>
              )}
            </Formik>
          </div>
        )}

        <div className="bg-white shadow rounded-lg overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-xl font-semibold">Tasks</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Title
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  {isAdmin && (
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Assigned To
                    </th>
                  )}
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {tasks.length === 0 ? (
                  <tr>
                    <td colSpan={isAdmin ? 4 : 3} className="px-6 py-4 text-center text-gray-500">
                      No tasks found
                    </td>
                  </tr>
                ) : (
                  tasks.map((task) => (
                    <tr key={task.id}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {task.title}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(
                            task.status
                          )}`}
                        >
                          {task.status}
                        </span>
                      </td>
                      {isAdmin && (
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {task.assignedUser?.email || 'N/A'}
                        </td>
                      )}
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        {task.status !== TaskStatus.TODO && (
                          <button
                            onClick={() => handleUpdateStatus(task.id, TaskStatus.TODO)}
                            className="text-blue-600 hover:text-blue-900 mr-3"
                          >
                            Mark as Todo
                          </button>
                        )}
                        {task.status !== TaskStatus.IN_PROGRESS && (
                          <button
                            onClick={() => handleUpdateStatus(task.id, TaskStatus.IN_PROGRESS)}
                            className="text-yellow-600 hover:text-yellow-900 mr-3"
                          >
                            Mark as In Progress
                          </button>
                        )}
                        {task.status !== TaskStatus.DONE && (
                          <button
                            onClick={() => handleUpdateStatus(task.id, TaskStatus.DONE)}
                            className="text-green-600 hover:text-green-900"
                          >
                            Mark as Done
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TaskList;

