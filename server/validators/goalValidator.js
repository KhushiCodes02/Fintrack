const { body } = require('express-validator');
const { GOAL_CATEGORIES } = require('../utils/constants');

exports.createGoalValidator = [
  body('title')
    .trim()
    .notEmpty().withMessage('Title is required')
    .isLength({ min: 3, max: 100 }).withMessage('Title must be 3-100 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 }).withMessage('Description cannot exceed 500 characters'),
  body('targetAmount')
    .notEmpty().withMessage('Target amount is required')
    .isFloat({ min: 1 }).withMessage('Target amount must be a positive number'),
  body('currentAmount')
    .optional()
    .isFloat({ min: 0 }).withMessage('Current amount cannot be negative'),
  body('deadline')
    .optional()
    .isISO8601().withMessage('Invalid deadline date'),
  body('category')
    .optional()
    .isIn(GOAL_CATEGORIES).withMessage('Invalid goal category'),
];

exports.updateGoalValidator = [
  body('title')
    .optional()
    .trim()
    .isLength({ min: 3, max: 100 }).withMessage('Title must be 3-100 characters'),
  body('targetAmount')
    .optional()
    .isFloat({ min: 1 }).withMessage('Target amount must be positive'),
  body('currentAmount')
    .optional()
    .isFloat({ min: 0 }).withMessage('Current amount cannot be negative'),
  body('deadline')
    .optional()
    .isISO8601().withMessage('Invalid deadline date'),
];

exports.addProgressValidator = [
  body('amount')
    .notEmpty().withMessage('Amount is required')
    .isFloat({ min: 0.01 }).withMessage('Amount must be positive'),
];
