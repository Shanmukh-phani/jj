import * as projectService from '../services/project.service.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const listPublicProjects = asyncHandler(async (req, res) => {
  const data = await projectService.listProjects({ query: req.query, publishedOnly: true });
  res.status(200).json(new ApiResponse(200, data, 'Projects retrieved'));
});

export const getPublicProjectBySlug = asyncHandler(async (req, res) => {
  const data = await projectService.getProjectBySlug(req.params.slug, { publishedOnly: true });
  res.status(200).json(new ApiResponse(200, data, 'Project retrieved'));
});

export const listAdminProjects = asyncHandler(async (req, res) => {
  const data = await projectService.listProjects({ query: req.query, publishedOnly: false });
  res.status(200).json(new ApiResponse(200, data, 'Projects retrieved'));
});

export const getAdminProject = asyncHandler(async (req, res) => {
  const data = await projectService.getProjectById(req.params.id);
  res.status(200).json(new ApiResponse(200, data, 'Project retrieved'));
});

export const createProject = asyncHandler(async (req, res) => {
  const data = await projectService.createProject(req.body);
  res.status(201).json(new ApiResponse(201, data, 'Project created'));
});

export const updateProject = asyncHandler(async (req, res) => {
  const data = await projectService.updateProject(req.params.id, req.body);
  res.status(200).json(new ApiResponse(200, data, 'Project updated'));
});

export const deleteProject = asyncHandler(async (req, res) => {
  await projectService.deleteProject(req.params.id);
  res.status(200).json(new ApiResponse(200, null, 'Project deleted'));
});
