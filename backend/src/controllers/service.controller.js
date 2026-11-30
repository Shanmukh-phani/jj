import * as serviceService from '../services/service.service.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const listPublicServices = asyncHandler(async (req, res) => {
  const data = await serviceService.listServices({ query: req.query, publishedOnly: true });
  res.status(200).json(new ApiResponse(200, data, 'Services retrieved'));
});

export const getPublicServiceBySlug = asyncHandler(async (req, res) => {
  const data = await serviceService.getServiceBySlug(req.params.slug, { publishedOnly: true });
  res.status(200).json(new ApiResponse(200, data, 'Service retrieved'));
});

export const listAdminServices = asyncHandler(async (req, res) => {
  const data = await serviceService.listServices({ query: req.query, publishedOnly: false });
  res.status(200).json(new ApiResponse(200, data, 'Services retrieved'));
});

export const getAdminService = asyncHandler(async (req, res) => {
  const data = await serviceService.getServiceById(req.params.id);
  res.status(200).json(new ApiResponse(200, data, 'Service retrieved'));
});

export const createService = asyncHandler(async (req, res) => {
  const data = await serviceService.createService(req.body);
  res.status(201).json(new ApiResponse(201, data, 'Service created'));
});

export const updateService = asyncHandler(async (req, res) => {
  const data = await serviceService.updateService(req.params.id, req.body);
  res.status(200).json(new ApiResponse(200, data, 'Service updated'));
});

export const deleteService = asyncHandler(async (req, res) => {
  await serviceService.deleteService(req.params.id);
  res.status(200).json(new ApiResponse(200, null, 'Service deleted'));
});
