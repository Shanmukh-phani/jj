import { body } from 'express-validator';

const passwordRules = body('password')
  .isString()
  .isLength({ min: 8, max: 72 })
  .withMessage('Password must be 8-72 characters.');

export const loginValidators = [
  body('email').trim().isEmail().withMessage('Enter a valid email address.').normalizeEmail(),
  passwordRules,
];

export const changePasswordValidators = [
  body('currentPassword')
    .isString()
    .isLength({ min: 8, max: 72 })
    .withMessage('Current password must be 8-72 characters.'),
  body('newPassword')
    .isString()
    .isLength({ min: 8, max: 72 })
    .withMessage('New password must be 8-72 characters.')
    .custom((value, { req }) => {
      if (value === req.body.currentPassword) {
        throw new Error('New password must be different from the current password.');
      }
      return true;
    }),
];
