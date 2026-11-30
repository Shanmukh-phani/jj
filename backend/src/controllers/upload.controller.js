import * as uploadService from '../services/upload.service.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';

export const uploadProjectImages = asyncHandler(async (req, res) => {
  const files = req.files || [];
  const images = await uploadService.uploadImageFiles(files);
  res.status(201).json(new ApiResponse(201, { images }, 'Images uploaded'));
});

export const deleteUploadedImage = asyncHandler(async (req, res) => {
  const { publicId, provider = 'cloudinary', src = '' } = req.body || {};
  await uploadService.deleteStoredImage({ publicId, provider, src });
  res.status(200).json(new ApiResponse(200, null, 'Image deleted'));
});

export const uploadVideo = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, 'Select an MP4 video to upload');
  }
  const video = await uploadService.uploadVideoFile(req.file);
  res.status(201).json(new ApiResponse(201, { video }, 'Video uploaded'));
});

export const deleteUploadedVideo = asyncHandler(async (req, res) => {
  const { publicId, provider = 'cloudinary', src = '' } = req.body || {};
  await uploadService.deleteStoredVideo({ publicId, provider, src });
  res.status(200).json(new ApiResponse(200, null, 'Video deleted'));
});
