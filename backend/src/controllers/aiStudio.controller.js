import * as aiStudioService from '../services/aiStudio.service.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

function parseJsonField(value, fallback) {
  if (value == null || value === '') return fallback;
  if (typeof value === 'object') return value;
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}

export const getStudioOptions = asyncHandler(async (_req, res) => {
  const data = aiStudioService.getStudioOptions();
  res.status(200).json(new ApiResponse(200, data, 'AI studio options'));
});

export const listSessions = asyncHandler(async (req, res) => {
  const data = await aiStudioService.listStudioSessions({
    limit: Number(req.query.limit) || 12,
  });
  res.status(200).json(new ApiResponse(200, { items: data }, 'Studio sessions'));
});

export const getSession = asyncHandler(async (req, res) => {
  const data = await aiStudioService.getStudioSession(req.params.id);
  res.status(200).json(new ApiResponse(200, data, 'Studio session'));
});

export const createSession = asyncHandler(async (req, res) => {
  const data = await aiStudioService.createStudioSession({
    file: req.file,
    roomType: req.body.roomType,
    colors: parseJsonField(req.body.colors, undefined),
    materials: parseJsonField(req.body.materials, []),
    region: req.body.region || 'full-wardrobe',
    notes: req.body.notes || '',
    adminId: req.admin?._id || null,
  });
  res.status(201).json(new ApiResponse(201, data, 'Studio session created'));
});

export const editSession = asyncHandler(async (req, res) => {
  const data = await aiStudioService.editStudioSession({
    sessionId: req.params.id,
    instruction: req.body.instruction || req.body.prompt || '',
    region: req.body.region,
    materials: parseJsonField(req.body.materials, undefined),
    colors: parseJsonField(req.body.colors, undefined),
    maskBase64: req.body.maskBase64 || req.body.mask || '',
    n: Number(req.body.n) || 1,
    adminId: req.admin?._id || null,
  });
  res.status(200).json(new ApiResponse(200, data, 'Studio design updated'));
});

export const setActiveVersion = asyncHandler(async (req, res) => {
  const data = await aiStudioService.setStudioActiveVersion(
    req.params.id,
    req.body.versionIndex,
  );
  res.status(200).json(new ApiResponse(200, data, 'Active version updated'));
});
