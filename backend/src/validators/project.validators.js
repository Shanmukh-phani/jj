import { body, query } from 'express-validator';
import { PROJECT_PROPERTY_TYPES } from '../models/Project.js';
import {
  booleanField,
  idParamValidator,
  paginationValidators,
  slugParamValidator,
} from './common.validators.js';

export const listProjectValidators = [
  ...paginationValidators,
  query('category').optional().isString().isLength({ max: 180 }).withMessage('Invalid category filter.'),
  query('featured').optional().isIn(['true', 'false', '1', '0']).withMessage('featured must be boolean-like.'),
  query('published').optional().isIn(['true', 'false', '1', '0']).withMessage('published must be boolean-like.'),
  query('isPublished').optional().isIn(['true', 'false', '1', '0']).withMessage('isPublished must be boolean-like.'),
  query('propertyType')
    .optional()
    .isIn(PROJECT_PROPERTY_TYPES)
    .withMessage('Invalid property type filter.'),
];

export const projectIdValidators = [...idParamValidator];
export const projectSlugValidators = [...slugParamValidator];

const mediaItemValidators = (prefix) => [
  body(`${prefix}.src`).optional().isString().isLength({ min: 1, max: 1000 }).withMessage(`${prefix}.src is invalid.`),
  body(`${prefix}.alt`).optional().isString().isLength({ max: 200 }).withMessage(`${prefix}.alt is too long.`),
  body(`${prefix}.publicId`).optional().isString().isLength({ max: 300 }).withMessage(`${prefix}.publicId is invalid.`),
  body(`${prefix}.width`).optional().isInt({ min: 0 }).withMessage(`${prefix}.width is invalid.`).toInt(),
  body(`${prefix}.height`).optional().isInt({ min: 0 }).withMessage(`${prefix}.height is invalid.`).toInt(),
  body(`${prefix}.format`).optional().isString().isLength({ max: 20 }).withMessage(`${prefix}.format is invalid.`),
  body(`${prefix}.bytes`).optional().isInt({ min: 0 }).withMessage(`${prefix}.bytes is invalid.`).toInt(),
  body(`${prefix}.order`).optional().isInt({ min: 0 }).withMessage(`${prefix}.order is invalid.`).toInt(),
  body(`${prefix}.provider`).optional().isIn(['cloudinary', 'local']).withMessage(`${prefix}.provider is invalid.`),
];

const imageArrayValidator = body('images')
  .optional()
  .isArray({ max: 30 })
  .withMessage('images must be an array with at most 30 items.');

const sharedProjectFields = [
  body('year').optional().isString().isLength({ max: 12 }).withMessage('Year is invalid.'),
  body('propertyType')
    .optional()
    .isIn(PROJECT_PROPERTY_TYPES)
    .withMessage('Select a valid property type.'),
  imageArrayValidator,
  ...mediaItemValidators('coverImage'),
  body('images.*.src').optional().isString().isLength({ min: 1, max: 1000 }).withMessage('Each image needs src.'),
  body('images.*.alt').optional().isString().isLength({ max: 200 }).withMessage('Image alt is too long.'),
  body('images.*.publicId').optional().isString().isLength({ max: 300 }).withMessage('Image publicId is invalid.'),
  body('images.*.provider').optional().isIn(['cloudinary', 'local']).withMessage('Image provider is invalid.'),
  body('images.*.order').optional().isInt({ min: 0 }).withMessage('Image order is invalid.').toInt(),
  booleanField('featured'),
  booleanField('isPublished'),
  body('order').optional().isInt({ min: 0 }).withMessage('order must be a non-negative integer.').toInt(),
];

export const createProjectValidators = [
  body('title').trim().isLength({ min: 2, max: 160 }).withMessage('Title must be 2-160 characters.'),
  body('slug').optional().trim().isLength({ min: 1, max: 180 }).withMessage('Slug is invalid.'),
  body('description').trim().isLength({ min: 10, max: 5000 }).withMessage('Description must be 10-5000 characters.'),
  body('location').trim().isLength({ min: 2, max: 160 }).withMessage('Location must be 2-160 characters.'),
  body('category').isMongoId().withMessage('category must be a valid Category id.'),
  body('coverImage.src').isString().isLength({ min: 1, max: 1000 }).withMessage('Cover image is required.'),
  body('images').isArray({ min: 1, max: 30 }).withMessage('Add at least one project image.'),
  ...sharedProjectFields,
];

export const updateProjectValidators = [
  ...idParamValidator,
  body('title').optional().trim().isLength({ min: 2, max: 160 }).withMessage('Title must be 2-160 characters.'),
  body('slug').optional().trim().isLength({ min: 1, max: 180 }).withMessage('Slug is invalid.'),
  body('description')
    .optional()
    .trim()
    .isLength({ min: 10, max: 5000 })
    .withMessage('Description must be 10-5000 characters.'),
  body('location').optional().trim().isLength({ min: 2, max: 160 }).withMessage('Location must be 2-160 characters.'),
  body('category').optional().isMongoId().withMessage('category must be a valid Category id.'),
  ...sharedProjectFields,
];

export const deleteImageValidators = [
  body('publicId').trim().isLength({ min: 1, max: 300 }).withMessage('publicId is required.'),
  body('provider').optional().isIn(['cloudinary', 'local']).withMessage('provider is invalid.'),
  body('src').optional().isString().isLength({ max: 1000 }).withMessage('src is invalid.'),
];
