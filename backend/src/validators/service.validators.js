import { body } from 'express-validator';
import {
  booleanField,
  idParamValidator,
  mediaValidators,
  paginationValidators,
  slugParamValidator,
} from './common.validators.js';

export const listServiceValidators = [...paginationValidators];
export const serviceIdValidators = [...idParamValidator];
export const serviceSlugValidators = [...slugParamValidator];

export const createServiceValidators = [
  body('title').trim().isLength({ min: 2, max: 160 }).withMessage('Title must be 2-160 characters.'),
  body('slug').optional().trim().isLength({ min: 1, max: 180 }).withMessage('Slug is invalid.'),
  body('summary').trim().isLength({ min: 5, max: 300 }).withMessage('Summary must be 5-300 characters.'),
  body('description')
    .trim()
    .isLength({ min: 10, max: 4000 })
    .withMessage('Description must be 10-4000 characters.'),
  body('icon').optional().isString().isLength({ max: 60 }).withMessage('Icon name is too long.'),
  ...mediaValidators('image'),
  body('order').optional().isInt({ min: 0 }).withMessage('order must be a non-negative integer.').toInt(),
  booleanField('isPublished'),
];

export const updateServiceValidators = [
  ...idParamValidator,
  body('title').optional().trim().isLength({ min: 2, max: 160 }).withMessage('Title must be 2-160 characters.'),
  body('slug').optional().trim().isLength({ min: 1, max: 180 }).withMessage('Slug is invalid.'),
  body('summary').optional().trim().isLength({ min: 5, max: 300 }).withMessage('Summary must be 5-300 characters.'),
  body('description')
    .optional()
    .trim()
    .isLength({ min: 10, max: 4000 })
    .withMessage('Description must be 10-4000 characters.'),
  body('icon').optional().isString().isLength({ max: 60 }).withMessage('Icon name is too long.'),
  ...mediaValidators('image'),
  body('order').optional().isInt({ min: 0 }).withMessage('order must be a non-negative integer.').toInt(),
  booleanField('isPublished'),
];
