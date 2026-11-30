import { body, param, query } from 'express-validator';

export const idParamValidator = [
  param('id').isMongoId().withMessage('Invalid resource identifier.'),
];

export const slugParamValidator = [
  param('slug').trim().isLength({ min: 1, max: 180 }).withMessage('Invalid slug.'),
];

export const paginationValidators = [
  query('page').optional().isInt({ min: 1 }).withMessage('page must be a positive integer.'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('limit must be between 1 and 100.'),
  query('search').optional().isString().isLength({ max: 120 }).withMessage('search is too long.'),
];

export const mediaValidators = (field, { required = false } = {}) => {
  const chain = [
    body(`${field}.src`)
      [required ? 'exists' : 'optional']({ checkFalsy: !required })
      .isString()
      .isLength({ min: required ? 1 : 0, max: 500 })
      .withMessage(`${field}.src must be a valid URL or path.`),
    body(`${field}.alt`).optional().isString().isLength({ max: 200 }).withMessage(`${field}.alt is too long.`),
  ];
  return chain;
};

export const booleanField = (field) =>
  body(field).optional().isBoolean().withMessage(`${field} must be a boolean.`).toBoolean();
