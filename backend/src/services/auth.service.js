import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { Admin } from '../models/Admin.js';
import { ApiError } from '../utils/ApiError.js';

function signToken(admin) {
  return jwt.sign(
    {
      sub: admin._id.toString(),
      role: admin.role,
      email: admin.email,
    },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn },
  );
}

export async function loginAdmin({ email, password }) {
  const normalizedEmail = String(email || '').trim().toLowerCase();
  const admin = await Admin.findOne({ email: normalizedEmail }).select('+password');

  if (!admin || !admin.isActive) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const matches = await admin.comparePassword(password);
  if (!matches) {
    throw new ApiError(401, 'Invalid email or password');
  }

  return {
    token: signToken(admin),
    admin: admin.toSafeObject(),
  };
}

export async function getAdminProfile(adminId) {
  const admin = await Admin.findById(adminId);
  if (!admin || !admin.isActive) {
    throw new ApiError(404, 'Admin not found');
  }
  return admin.toSafeObject();
}

export async function changeAdminPassword(adminId, { currentPassword, newPassword }) {
  const admin = await Admin.findById(adminId).select('+password');

  if (!admin || !admin.isActive) {
    throw new ApiError(404, 'Admin not found');
  }

  const matches = await admin.comparePassword(currentPassword);
  if (!matches) {
    throw new ApiError(401, 'Current password is incorrect');
  }

  if (currentPassword === newPassword) {
    throw new ApiError(400, 'New password must be different from the current password');
  }

  admin.password = newPassword;
  await admin.save();

  return {
    token: signToken(admin),
    admin: admin.toSafeObject(),
  };
}
