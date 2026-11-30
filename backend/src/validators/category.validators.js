import { body } from 'express-validator';
import { booleanField, idParamValidator, mediaValidators, paginationValidators } from './common.validators.js';

export const listCategoryValidators = [...paginationValidators];

export const categoryIdValidators = [...idParamValidator];

export const createCategoryValidators = [
  body('name').trim().isLength({ min: 2, max: 120 }).withMessage('Name must be 2-120 characters.'),
  body('slug').optional().trim().isLength({ min: 1, max: 140 }).withMessage('Slug is invalid.'),
  body('description').optional().isString().isLength({ max: 1000 }).withMessage('Description is too long.'),
  body('order').optional().isInt({ min: 0 }).withMessage('order must be a non-negative integer.').toInt(),
  booleanField('isPublished'),
  ...mediaValidators('image'),
];

export const updateCategoryValidators = [
  ...idParamValidator,
  body('name').optional().trim().isLength({ min: 2, max: 120 }).withMessage('Name must be 2-120 characters.'),
  body('slug').optional().trim().isLength({ min: 1, max: 140 }).withMessage('Slug is invalid.'),
  body('description').optional().isString().isLength({ max: 1000 }).withMessage('Description is too long.'),
  body('order').optional().isInt({ min: 0 }).withMessage('order must be a non-negative integer.').toInt(),
  booleanField('isPublished'),
  ...mediaValidators('image'),
];
