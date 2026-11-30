import * as galleryService from '../services/gallery.service.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const listPublicGallery = asyncHandler(async (req, res) => {
  const data = await galleryService.listGalleryItems({ query: req.query, publishedOnly: true });
  res.status(200).json(new ApiResponse(200, data, 'Gallery retrieved'));
});

export const listPublicGalleryCategories = asyncHandler(async (_req, res) => {
  const data = await galleryService.listGalleryCategories({ publishedOnly: true });
  res.status(200).json(new ApiResponse(200, data, 'Gallery categories retrieved'));
});

export const listAdminGallery = asyncHandler(async (req, res) => {
  const data = await galleryService.listGalleryItems({ query: req.query, publishedOnly: false });
  res.status(200).json(new ApiResponse(200, data, 'Gallery retrieved'));
});

export const getAdminGalleryItem = asyncHandler(async (req, res) => {
  const data = await galleryService.getGalleryItemById(req.params.id);
  res.status(200).json(new ApiResponse(200, data, 'Gallery item retrieved'));
});

export const createGalleryItem = asyncHandler(async (req, res) => {
  const data = await galleryService.createGalleryItem(req.body);
  res.status(201).json(new ApiResponse(201, data, 'Gallery item created'));
});

export const createGalleryItemsBulk = asyncHandler(async (req, res) => {
  const data = await galleryService.createGalleryItemsBulk(req.body.items || req.body);
  res.status(201).json(new ApiResponse(201, data, 'Gallery items created'));
});

export const updateGalleryItem = asyncHandler(async (req, res) => {
  const data = await galleryService.updateGalleryItem(req.params.id, req.body);
  res.status(200).json(new ApiResponse(200, data, 'Gallery item updated'));
});

export const deleteGalleryItem = asyncHandler(async (req, res) => {
  await galleryService.deleteGalleryItem(req.params.id);
  res.status(200).json(new ApiResponse(200, null, 'Gallery item deleted'));
});
