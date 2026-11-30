import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { env } from '../config/env.js';
import { Admin } from '../models/Admin.js';

async function upsertAdmin() {
  const email = env.seedAdmin.email.toLowerCase();
  let admin = await Admin.findOne({ email }).select('+password');

  if (!admin) {
    admin = await Admin.create({
      name: env.seedAdmin.name,
      email,
      password: env.seedAdmin.password,
      role: 'admin',
      isActive: true,
    });
    console.log(`Created admin: ${admin.email}`);
    return admin;
  }

  admin.name = env.seedAdmin.name;
  admin.role = 'admin';
  admin.isActive = true;
  admin.password = env.seedAdmin.password;
  await admin.save();
  console.log(`Updated admin: ${admin.email}`);
  return admin;
}

async function seedAdmin() {
  await connectDB();
  await upsertAdmin();
  console.log('Admin seed complete. Credentials are taken from ADMIN_* environment variables.');
}

seedAdmin()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
