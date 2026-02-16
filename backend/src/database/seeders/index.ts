import sequelize from '../../config/database.js';
import User, { UserRole } from '../../models/User.js';
import { hashPassword } from '../../utils/bcrypt.js';

const seedUsers = async () => {
  try {
    // Sync database first
    await sequelize.sync({ alter: true });
    console.log('Database synchronized');

    // Check if users already exist
    const existingAdmin = await User.findOne({ where: { email: 'admin@example.com' } });
    const existingUser = await User.findOne({ where: { email: 'user@example.com' } });

    if (existingAdmin && existingUser) {
      console.log('Users already seeded');
      return;
    }

    // Create Admin user
    if (!existingAdmin) {
      const adminPassword = await hashPassword('admin123');
      await User.create({
        email: 'admin@example.com',
        password: adminPassword,
        role: UserRole.ADMIN,
      });
      console.log('Admin user created: admin@example.com / admin123');
    }

    // Create Regular user
    if (!existingUser) {
      const userPassword = await hashPassword('user123');
      await User.create({
        email: 'user@example.com',
        password: userPassword,
        role: UserRole.USER,
      });
      console.log('Regular user created: user@example.com / user123');
    }

    console.log('Seeding completed successfully');
  } catch (error) {
    console.error('Error seeding database:', error);
    throw error;
  } finally {
    await sequelize.close();
  }
};

// Run seeder
(async () => {
  try {
    await seedUsers();
    console.log('Seeder finished');
    process.exit(0);
  } catch (error) {
    console.error('Seeder failed:', error);
    process.exit(1);
  }
})();

