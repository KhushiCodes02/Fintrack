const { body } = require('express-validator');
const { CURRENCIES } = require('../utils/constants');

exports.updateProfileValidator = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 }).withMessage('Name must be 2-50 characters'),
  body('currency')
    .optional()
    .isIn(CURRENCIES).withMessage('Invalid currency'),
  body('monthlyBudget')
    .optional()
    .isFloat({ min: 0 }).withMessage('Monthly budget cannot be negative'),
  body('preferences')
    .optional()
    .isObject().withMessage('Preferences must be an object'),
];

exports.changePasswordValidator = [
  body('currentPassword')
    .notEmpty().withMessage('Current password is required'),
  body('newPassword')
    .notEmpty().withMessage('New password is required')
    .isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
];
