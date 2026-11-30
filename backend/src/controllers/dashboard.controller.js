import * as dashboardService from '../services/dashboard.service.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getDashboard = asyncHandler(async (_req, res) => {
  const data = await dashboardService.getDashboardOverview();
  res.status(200).json(new ApiResponse(200, data, 'Dashboard overview'));
});
