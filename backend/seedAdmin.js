import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import User from './models/User.js';

dotenv.config();
await mongoose.connect(process.env.MONGO_URI);
const email = 'admin@darshanease.com';
if (await User.findOne({ email })) {
  console.log('Admin already exists');
} else {
  await User.create({ name: 'Admin', email, phone: '0000000000', role: 'admin', password: await bcrypt.hash('admin123', 10) });
  console.log('Admin created -> admin@darshanease.com / admin123');
}
process.exit(0);
