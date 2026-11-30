import * as designService from '../services/design.service.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getDesignMeta = asyncHandler(async (_req, res) => {
  res.status(200).json(new ApiResponse(200, designService.getDesignMeta(), 'Design meta'));
});

export const listPublicDesigns = asyncHandler(async (req, res) => {
  const data = await designService.listDesigns({ query: req.query, publishedOnly: true });
  res.status(200).json(new ApiResponse(200, data, 'Designs'));
});

export const getPublicDesignBySlug = asyncHandler(async (req, res) => {
  const design = await designService.getDesignBySlug(req.params.slug, { publishedOnly: true });
  const related = await designService.listRelatedDesigns(design, { limit: 4 });
  res.status(200).json(new ApiResponse(200, { design, related }, 'Design detail'));
});

export const listAdminDesigns = asyncHandler(async (req, res) => {
  const data = await designService.listDesigns({ query: req.query, publishedOnly: false });
  res.status(200).json(new ApiResponse(200, data, 'Admin designs'));
});

export const getAdminDesign = asyncHandler(async (req, res) => {
  const data = await designService.getDesignById(req.params.id);
  res.status(200).json(new ApiResponse(200, data, 'Admin design'));
});

export const createDesign = asyncHandler(async (req, res) => {
  const data = await designService.createDesign(req.body);
  res.status(201).json(new ApiResponse(201, data, 'Design created'));
});

export const updateDesign = asyncHandler(async (req, res) => {
  const data = await designService.updateDesign(req.params.id, req.body);
  res.status(200).json(new ApiResponse(200, data, 'Design updated'));
});

export const deleteDesign = asyncHandler(async (req, res) => {
  await designService.deleteDesign(req.params.id);
  res.status(200).json(new ApiResponse(200, null, 'Design deleted'));
});
