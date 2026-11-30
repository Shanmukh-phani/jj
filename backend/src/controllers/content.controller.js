import * as contentService from '../services/content.service.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getPublicContent = asyncHandler(async (_req, res) => {
  const data = await contentService.getPublicWebsiteContent();
  res.status(200).json(new ApiResponse(200, data, 'Website content retrieved'));
});
