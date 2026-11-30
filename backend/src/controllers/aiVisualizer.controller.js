import * as aiVisualizerService from '../services/aiVisualizer.service.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getOptions = asyncHandler(async (_req, res) => {
  const data = aiVisualizerService.getAiVisualizerOptions();
  res.status(200).json(new ApiResponse(200, data, 'AI visualizer options'));
});

export const generateConcept = asyncHandler(async (req, res) => {
  const data = await aiVisualizerService.generateInteriorConcept({
    file: req.file,
    roomType: req.body.roomType,
    colors: req.body.colors,
    notes: req.body.notes || '',
    adminId: req.admin?._id || req.user?._id || null,
  });
  res.status(201).json(new ApiResponse(201, data, 'AI interior concept generated and stored'));
});

export const listGenerations = asyncHandler(async (req, res) => {
  const data = await aiVisualizerService.listGenerations({ query: req.query });
  res.status(200).json(new ApiResponse(200, data, 'Stored generations'));
});

export const downloadGeneration = asyncHandler(async (req, res) => {
  const file = await aiVisualizerService.resolveGenerationFile(req.params.id);
  res.setHeader('Content-Type', file.mime || 'application/octet-stream');
  res.setHeader('Content-Disposition', `attachment; filename="${file.filename}"`);
  res.setHeader('Cache-Control', 'private, no-store');

  if (file.buffer) {
    res.status(200).send(file.buffer);
    return;
  }

  res.download(file.absolute, file.filename);
});

export const deleteGeneration = asyncHandler(async (req, res) => {
  await aiVisualizerService.deleteGeneration(req.params.id);
  res.status(200).json(new ApiResponse(200, null, 'Generated image deleted'));
});

export const saveCustomizerPreview = asyncHandler(async (req, res) => {
  const data = await aiVisualizerService.saveCustomizerPreview({
    imageBase64: req.body.imageBase64 || req.body.image,
    mime: req.body.mime || 'image/png',
    designSlug: req.body.designSlug || '',
    designTitle: req.body.designTitle || '',
    selections: req.body.selections || {},
    summary: req.body.summary || [],
    adminId: req.admin?._id || null,
  });
  res.status(201).json(new ApiResponse(201, data, 'Customizer preview stored'));
});

export const downloadPublicGeneration = asyncHandler(async (req, res) => {
  const file = await aiVisualizerService.resolveGenerationFile(req.params.id);
  // Public download only for customizer previews.
  if (file.record?.type !== 'customizer-preview') {
    res.status(404).json(new ApiResponse(404, null, 'Preview not found'));
    return;
  }
  res.setHeader('Content-Type', file.mime || 'application/octet-stream');
  res.setHeader('Content-Disposition', `attachment; filename="${file.filename}"`);
  res.setHeader('Cache-Control', 'private, no-store');
  if (file.buffer) {
    res.status(200).send(file.buffer);
    return;
  }
  res.download(file.absolute, file.filename);
});
