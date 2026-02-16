import sequelize from '../config/database.js';
import User from './User.js';
import Task from './Task.js';

// Initialize all models
const models = {
  User,
  Task,
};

// Sync database (create tables if they don't exist)
export const syncDatabase = async () => {
  try {
    await sequelize.authenticate();
    console.log('Database connection established successfully.');

    // Sync all models (create tables if they don't exist, don't alter existing)
    await sequelize.sync({ alter: true });
    console.log('Database synchronized successfully.');
  } catch (error) {
    console.error('Unable to connect to the database:', error);
    throw error;
  }
};

export default models;

