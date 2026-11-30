import { body, query } from 'express-validator';
import { DESIGN_COLLECTION_VALUES, DESIGN_FINISH_TYPES } from '../constants/designCollections.js';
import {
  booleanField,
  idParamValidator,
  mediaValidators,
  paginationValidators,
  slugParamValidator,
} from './common.validators.js';

const collectionValidator = body('collection')
  .isIn(DESIGN_COLLECTION_VALUES)
  .withMessage('Select a valid design collection.');

const finishTypeValidator = body('finishType')
  .optional()
  .isIn(DESIGN_FINISH_TYPES)
  .withMessage('Select a valid finish type.');

export const listDesignValidators = [
  ...paginationValidators,
  query('collection').optional().isString().isLength({ max: 60 }),
  query('finishType').optional().isString().isLength({ max: 40 }),
  query('featured').optional().isIn(['true', 'false', '1', '0']),
  query('published').optional().isIn(['true', 'false', '1', '0']),
  query('isPublished').optional().isIn(['true', 'false', '1', '0']),
];

export const designIdValidators = idParamValidator;
export const designSlugValidators = slugParamValidator;

export const createDesignValidators = [
  body('title').trim().isLength({ min: 2, max: 160 }).withMessage('Design name is required.'),
  body('slug').optional().trim().isLength({ max: 180 }),
  body('description').optional().trim().isLength({ max: 5000 }),
  collectionValidator,
  finishTypeValidator,
  body('finish').optional().trim().isLength({ max: 120 }),
  body('color').optional().trim().isLength({ max: 120 }),
  body('materials').optional().isArray({ max: 20 }),
  body('materials.*').optional().isString().isLength({ max: 80 }),
  ...mediaValidators('coverImage', { required: true }),
  body('images').optional().isArray({ max: 24 }),
  body('images.*.src').optional().isString().isLength({ min: 1, max: 500 }),
  booleanField('featured'),
  booleanField('isPublished'),
  body('order').optional().isInt({ min: 0, max: 9999 }).toInt(),
  body('customizer').optional().isObject(),
  body('customizer.enabled').optional().isBoolean().toBoolean(),
  body('customizer.optionGroups').optional().isArray({ max: 20 }),
  body('customizer.layers').optional().isArray({ max: 24 }),
];

export const updateDesignValidators = [
  ...idParamValidator,
  body('title').optional().trim().isLength({ min: 2, max: 160 }),
  body('slug').optional().trim().isLength({ max: 180 }),
  body('description').optional().trim().isLength({ max: 5000 }),
  body('collection').optional().isIn(DESIGN_COLLECTION_VALUES),
  finishTypeValidator,
  body('finish').optional().trim().isLength({ max: 120 }),
  body('color').optional().trim().isLength({ max: 120 }),
  body('materials').optional().isArray({ max: 20 }),
  body('materials.*').optional().isString().isLength({ max: 80 }),
  ...mediaValidators('coverImage', { required: false }),
  body('images').optional().isArray({ max: 24 }),
  body('images.*.src').optional().isString().isLength({ min: 1, max: 500 }),
  booleanField('featured'),
  booleanField('isPublished'),
  body('order').optional().isInt({ min: 0, max: 9999 }).toInt(),
  body('customizer').optional().isObject(),
  body('customizer.enabled').optional().isBoolean().toBoolean(),
  body('customizer.optionGroups').optional().isArray({ max: 20 }),
  body('customizer.layers').optional().isArray({ max: 24 }),
];
