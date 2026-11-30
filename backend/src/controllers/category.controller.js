import * as categoryService from '../services/category.service.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const listPublicCategories = asyncHandler(async (req, res) => {
  const data = await categoryService.listCategories({ query: req.query, publishedOnly: true });
  res.status(200).json(new ApiResponse(200, data, 'Categories retrieved'));
});

export const listAdminCategories = asyncHandler(async (req, res) => {
  const data = await categoryService.listCategories({ query: req.query, publishedOnly: false });
  res.status(200).json(new ApiResponse(200, data, 'Categories retrieved'));
});

export const getAdminCategory = asyncHandler(async (req, res) => {
  const data = await categoryService.getCategoryById(req.params.id);
  res.status(200).json(new ApiResponse(200, data, 'Category retrieved'));
});

export const createCategory = asyncHandler(async (req, res) => {
  const data = await categoryService.createCategory(req.body);
  res.status(201).json(new ApiResponse(201, data, 'Category created'));
});

export const updateCategory = asyncHandler(async (req, res) => {
  const data = await categoryService.updateCategory(req.params.id, req.body);
  res.status(200).json(new ApiResponse(200, data, 'Category updated'));
});

export const deleteCategory = asyncHandler(async (req, res) => {
  await categoryService.deleteCategory(req.params.id);
  res.status(200).json(new ApiResponse(200, null, 'Category deleted'));
});
