import * as settingsService from '../services/settings.service.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getPublicSettings = asyncHandler(async (_req, res) => {
  const data = await settingsService.getSettings();
  res.status(200).json(new ApiResponse(200, data, 'Website settings retrieved'));
});

export const getAdminSettings = asyncHandler(async (_req, res) => {
  const data = await settingsService.getSettings();
  res.status(200).json(new ApiResponse(200, data, 'Website settings retrieved'));
});

export const updateSettings = asyncHandler(async (req, res) => {
  const data = await settingsService.updateSettings(req.body);
  res.status(200).json(new ApiResponse(200, data, 'Website settings updated'));
});

export const replaceSettings = asyncHandler(async (req, res) => {
  const data = await settingsService.replaceSettings(req.body);
  res.status(200).json(new ApiResponse(200, data, 'Website settings replaced'));
});

export const resetSettings = asyncHandler(async (_req, res) => {
  const data = await settingsService.resetSettings();
  res.status(200).json(new ApiResponse(200, data, 'Website settings reset'));
});
