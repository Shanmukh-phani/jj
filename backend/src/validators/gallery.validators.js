import { body, query } from 'express-validator';
import { booleanField, idParamValidator, paginationValidators } from './common.validators.js';

const imageValidators = (required = false) => [
  body('image.src')
    [required ? 'exists' : 'optional']({ checkFalsy: required })
    .isString()
    .isLength({ min: required ? 1 : 0, max: 1000 })
    .withMessage('image.src is required.'),
  body('image.alt').optional().isString().isLength({ max: 200 }).withMessage('image.alt is too long.'),
  body('image.publicId').optional().isString().isLength({ max: 300 }),
  body('image.provider').optional().isIn(['cloudinary', 'local', '']),
];

export const listGalleryValidators = [
  ...paginationValidators,
  query('category').optional().isString().isLength({ max: 80 }),
  query('published').optional().isIn(['true', 'false', '1', '0']),
];

export const galleryIdValidators = [...idParamValidator];

export const createGalleryValidators = [
  body('title').optional().isString().isLength({ max: 160 }).withMessage('title is too long.'),
  body('caption').optional().isString().isLength({ max: 500 }).withMessage('caption is too long.'),
  body('category').optional().isString().isLength({ max: 80 }).withMessage('category is too long.'),
  body('order').optional().isInt({ min: 0 }).withMessage('order must be a non-negative integer.').toInt(),
  booleanField('isPublished'),
  ...imageValidators(true),
];

export const createGalleryBulkValidators = [
  body('items').isArray({ min: 1, max: 40 }).withMessage('Provide 1-40 gallery items.'),
  body('items.*.title').optional().isString().isLength({ max: 160 }),
  body('items.*.caption').optional().isString().isLength({ max: 500 }),
  body('items.*.category').optional().isString().isLength({ max: 80 }),
  body('items.*.order').optional().isInt({ min: 0 }).toInt(),
  body('items.*.isPublished').optional().isBoolean().toBoolean(),
  body('items.*.image.src').isString().isLength({ min: 1, max: 1000 }).withMessage('Each item needs an image.'),
  body('items.*.image.alt').optional().isString().isLength({ max: 200 }),
  body('items.*.image.publicId').optional().isString().isLength({ max: 300 }),
  body('items.*.image.provider').optional().isIn(['cloudinary', 'local', '']),
];

export const updateGalleryValidators = [
  ...idParamValidator,
  body('title').optional().isString().isLength({ max: 160 }),
  body('caption').optional().isString().isLength({ max: 500 }),
  body('category').optional().isString().isLength({ max: 80 }),
  body('order').optional().isInt({ min: 0 }).toInt(),
  booleanField('isPublished'),
  ...imageValidators(false),
];
