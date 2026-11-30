import { body, query } from 'express-validator';
import { VIDEO_SOURCE_TYPES } from '../models/Video.js';
import { booleanField, idParamValidator, paginationValidators } from './common.validators.js';

const thumbnailOptional = [
  body('thumbnail.src').optional().isString().isLength({ max: 1000 }),
  body('thumbnail.alt').optional().isString().isLength({ max: 200 }),
  body('thumbnail.publicId').optional().isString().isLength({ max: 300 }),
  body('thumbnail.provider').optional().isIn(['cloudinary', 'local', '']),
];

const videoAssetOptional = [
  body('video.src').optional().isString().isLength({ max: 1000 }),
  body('video.publicId').optional().isString().isLength({ max: 300 }),
  body('video.provider').optional().isIn(['cloudinary', 'local', '']),
  body('video.format').optional().isString().isLength({ max: 40 }),
  body('video.bytes').optional().isInt({ min: 0 }).toInt(),
  body('video.duration').optional().isFloat({ min: 0 }).toFloat(),
  body('video.width').optional().isInt({ min: 0 }).toInt(),
  body('video.height').optional().isInt({ min: 0 }).toInt(),
];

export const listVideoValidators = [
  ...paginationValidators,
  query('category').optional().isString().isLength({ max: 80 }),
  query('sourceType').optional().isIn(VIDEO_SOURCE_TYPES),
  query('published').optional().isIn(['true', 'false', '1', '0']),
  query('featured').optional().isIn(['true', 'false', '1', '0']),
];

export const videoIdValidators = [...idParamValidator];

export const createVideoValidators = [
  body('title').trim().isLength({ min: 2, max: 160 }).withMessage('Title must be 2-160 characters.'),
  body('description').optional().isString().isLength({ max: 2000 }),
  body('category').optional().isString().isLength({ max: 80 }),
  body('sourceType').isIn(VIDEO_SOURCE_TYPES).withMessage('sourceType must be instagram or upload.'),
  body('instagramUrl').optional().isString().isLength({ max: 500 }),
  body('order').optional().isInt({ min: 0 }).toInt(),
  booleanField('isPublished'),
  booleanField('featured'),
  ...thumbnailOptional,
  ...videoAssetOptional,
];

export const updateVideoValidators = [
  ...idParamValidator,
  body('title').optional().trim().isLength({ min: 2, max: 160 }),
  body('description').optional().isString().isLength({ max: 2000 }),
  body('category').optional().isString().isLength({ max: 80 }),
  body('sourceType').optional().isIn(VIDEO_SOURCE_TYPES),
  body('instagramUrl').optional().isString().isLength({ max: 500 }),
  body('order').optional().isInt({ min: 0 }).toInt(),
  booleanField('isPublished'),
  booleanField('featured'),
  ...thumbnailOptional,
  ...videoAssetOptional,
];

export const reorderVideoValidators = [
  body('orderedIds').isArray({ min: 1 }).withMessage('orderedIds must be a non-empty array.'),
  body('orderedIds.*').isMongoId().withMessage('Each ordered id must be valid.'),
];
