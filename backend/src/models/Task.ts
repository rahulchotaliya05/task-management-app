import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';
import User from './User.js';

export enum TaskStatus {
  TODO = 'todo',
  IN_PROGRESS = 'in-progress',
  DONE = 'done',
}

const Task = sequelize.define(
  'Task',
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },
    title: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM(...Object.values(TaskStatus)),
      allowNull: false,
      defaultValue: TaskStatus.TODO,
    },
    assignedTo: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      references: {
        model: User,
        key: 'id',
      },
    },
  },
  {
    tableName: 'tasks',
    timestamps: true,
  }
);

// Define associations
Task.belongsTo(User, { foreignKey: 'assignedTo', as: 'assignedUser' });
User.hasMany(Task, { foreignKey: 'assignedTo', as: 'tasks' });

export default Task;

