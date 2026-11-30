import { body } from 'express-validator';
import { booleanField, idParamValidator, mediaValidators, paginationValidators } from './common.validators.js';

export const listTestimonialValidators = [...paginationValidators];
export const testimonialIdValidators = [...idParamValidator];

export const createTestimonialValidators = [
  body('name').trim().isLength({ min: 2, max: 120 }).withMessage('Name must be 2-120 characters.'),
  body('role').optional().isString().isLength({ max: 160 }).withMessage('Role is too long.'),
  body('quote').trim().isLength({ min: 10, max: 2000 }).withMessage('Quote must be 10-2000 characters.'),
  body('rating').optional().isInt({ min: 1, max: 5 }).withMessage('Rating must be 1-5.').toInt(),
  body('order').optional().isInt({ min: 0 }).withMessage('order must be a non-negative integer.').toInt(),
  booleanField('isPublished'),
  ...mediaValidators('avatar'),
];

export const updateTestimonialValidators = [
  ...idParamValidator,
  body('name').optional().trim().isLength({ min: 2, max: 120 }).withMessage('Name must be 2-120 characters.'),
  body('role').optional().isString().isLength({ max: 160 }).withMessage('Role is too long.'),
  body('quote').optional().trim().isLength({ min: 10, max: 2000 }).withMessage('Quote must be 10-2000 characters.'),
  body('rating').optional().isInt({ min: 1, max: 5 }).withMessage('Rating must be 1-5.').toInt(),
  body('order').optional().isInt({ min: 0 }).withMessage('order must be a non-negative integer.').toInt(),
  booleanField('isPublished'),
  ...mediaValidators('avatar'),
];
