import * as videoService from '../services/video.service.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const listPublicVideos = asyncHandler(async (req, res) => {
  const data = await videoService.listVideos({ query: req.query, publishedOnly: true });
  res.status(200).json(new ApiResponse(200, data, 'Videos retrieved'));
});

export const listPublicVideoCategories = asyncHandler(async (_req, res) => {
  const data = await videoService.listVideoCategories({ publishedOnly: true });
  res.status(200).json(new ApiResponse(200, data, 'Video categories retrieved'));
});

export const listAdminVideos = asyncHandler(async (req, res) => {
  const data = await videoService.listVideos({ query: req.query, publishedOnly: false });
  res.status(200).json(new ApiResponse(200, data, 'Videos retrieved'));
});

export const getAdminVideo = asyncHandler(async (req, res) => {
  const data = await videoService.getVideoById(req.params.id);
  res.status(200).json(new ApiResponse(200, data, 'Video retrieved'));
});

export const createVideo = asyncHandler(async (req, res) => {
  const data = await videoService.createVideo(req.body);
  res.status(201).json(new ApiResponse(201, data, 'Video created'));
});

export const updateVideo = asyncHandler(async (req, res) => {
  const data = await videoService.updateVideo(req.params.id, req.body);
  res.status(200).json(new ApiResponse(200, data, 'Video updated'));
});

export const deleteVideo = asyncHandler(async (req, res) => {
  await videoService.deleteVideo(req.params.id);
  res.status(200).json(new ApiResponse(200, null, 'Video deleted'));
});

export const reorderVideos = asyncHandler(async (req, res) => {
  const data = await videoService.reorderVideos(req.body.orderedIds || []);
  res.status(200).json(new ApiResponse(200, data, 'Videos reordered'));
});
