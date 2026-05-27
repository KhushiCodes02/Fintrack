const { body, query } = require('express-validator');
const { CATEGORIES } = require('../utils/constants');

exports.createBudgetValidator = [
  body('category')
    .trim()
    .notEmpty().withMessage('Category is required')
    .isIn(CATEGORIES).withMessage('Invalid category'),
  body('limit')
    .notEmpty().withMessage('Budget limit is required')
    .isFloat({ min: 1 }).withMessage('Limit must be a positive number'),
  body('month')
    .notEmpty().withMessage('Month is required')
    .isInt({ min: 1, max: 12 }).withMessage('Month must be 1-12'),
  body('year')
    .notEmpty().withMessage('Year is required')
    .isInt({ min: 2020, max: 2100 }).withMessage('Invalid year'),
  body('thresholdPercent')
    .optional()
    .isInt({ min: 1, max: 100 }).withMessage('Threshold must be 1-100'),
];

exports.updateBudgetValidator = [
  body('limit')
    .optional()
    .isFloat({ min: 1 }).withMessage('Limit must be a positive number'),
  body('thresholdPercent')
    .optional()
    .isInt({ min: 1, max: 100 }).withMessage('Threshold must be 1-100'),
  body('notificationsEnabled')
    .optional()
    .isBoolean().withMessage('notificationsEnabled must be a boolean'),
];

exports.listBudgetsValidator = [
  query('month')
    .optional()
    .isInt({ min: 1, max: 12 }).withMessage('Month must be 1-12'),
  query('year')
    .optional()
    .isInt({ min: 2020 }).withMessage('Invalid year'),
];
