import { body, query } from 'express-validator';
import { ENQUIRY_PROPERTY_TYPES, ENQUIRY_STATUSES } from '../models/Enquiry.js';
import { idParamValidator, paginationValidators } from './common.validators.js';

export const createEnquiryValidators = [
  body('name').trim().isLength({ min: 2, max: 120 }).withMessage('Name must be 2-120 characters.'),
  body('phone')
    .trim()
    .matches(/^[+]?[\d\s()-]{8,20}$/)
    .withMessage('Enter a valid phone number.'),
  body('email').trim().isEmail().withMessage('Enter a valid email address.').normalizeEmail(),
  body('propertyType')
    .isIn(ENQUIRY_PROPERTY_TYPES)
    .withMessage('Select a valid property type.'),
  body('location').trim().isLength({ min: 2, max: 160 }).withMessage('Location must be 2-160 characters.'),
  body('requirements')
    .trim()
    .isLength({ min: 20, max: 4000 })
    .withMessage('Requirements must be 20-4000 characters.'),
];

export const listEnquiryValidators = [
  ...paginationValidators,
  query('status').optional().isIn(ENQUIRY_STATUSES).withMessage('Invalid status filter.'),
];

export const enquiryIdValidators = [...idParamValidator];

export const updateEnquiryValidators = [
  ...idParamValidator,
  body('status').optional().isIn(ENQUIRY_STATUSES).withMessage('Invalid status.'),
  body('adminNotes').optional().isString().isLength({ max: 2000 }).withMessage('Notes are too long.'),
];
