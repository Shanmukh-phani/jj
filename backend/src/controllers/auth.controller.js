import * as authService from '../services/auth.service.js';
import { clearAuthCookie, setAuthCookie } from '../utils/authCookies.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const login = asyncHandler(async (req, res) => {
  const { token, admin } = await authService.loginAdmin(req.body);
  setAuthCookie(res, token);
  res.status(200).json(new ApiResponse(200, { admin }, 'Login successful'));
});

export const logout = asyncHandler(async (_req, res) => {
  clearAuthCookie(res);
  res.status(200).json(new ApiResponse(200, null, 'Logged out successfully'));
});

export const me = asyncHandler(async (req, res) => {
  const data = await authService.getAdminProfile(req.admin._id);
  res.status(200).json(new ApiResponse(200, data, 'Admin profile'));
});

export const changePassword = asyncHandler(async (req, res) => {
  const { token, admin } = await authService.changeAdminPassword(req.admin._id, req.body);
  setAuthCookie(res, token);
  res.status(200).json(new ApiResponse(200, { admin }, 'Password updated successfully'));
});
