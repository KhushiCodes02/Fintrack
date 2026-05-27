const { body, query } = require('express-validator');
const { TRANSACTION_TYPES, CATEGORIES, PAYMENT_METHODS, RECURRING_INTERVALS } = require('../utils/constants');

exports.createTransactionValidator = [
  body('type')
    .trim()
    .notEmpty().withMessage('Transaction type is required')
    .isIn(TRANSACTION_TYPES).withMessage('Type must be income or expense'),
  body('category')
    .trim()
    .notEmpty().withMessage('Category is required')
    .isIn(CATEGORIES).withMessage(`Category must be one of: ${CATEGORIES.join(', ')}`),
  body('amount')
    .notEmpty().withMessage('Amount is required')
    .isFloat({ min: 0.01 }).withMessage('Amount must be a positive number'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 300 }).withMessage('Description cannot exceed 300 characters'),
  body('date')
    .optional()
    .isISO8601().withMessage('Invalid date format'),
  body('paymentMethod')
    .optional()
    .isIn(PAYMENT_METHODS).withMessage('Invalid payment method'),
  body('isRecurring')
    .optional()
    .isBoolean().withMessage('isRecurring must be a boolean'),
  body('recurringInterval')
    .optional()
    .isIn(RECURRING_INTERVALS).withMessage('Invalid recurring interval'),
];

exports.updateTransactionValidator = [
  body('type')
    .optional()
    .trim()
    .isIn(TRANSACTION_TYPES).withMessage('Type must be income or expense'),
  body('category')
    .optional()
    .trim()
    .isIn(CATEGORIES).withMessage('Invalid category'),
  body('amount')
    .optional()
    .isFloat({ min: 0.01 }).withMessage('Amount must be a positive number'),
  body('date')
    .optional()
    .isISO8601().withMessage('Invalid date format'),
];

exports.listTransactionsValidator = [
  query('page')
    .optional()
    .isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1-100'),
  query('type')
    .optional()
    .isIn(TRANSACTION_TYPES).withMessage('Invalid transaction type'),
  query('category')
    .optional()
    .isIn(CATEGORIES).withMessage('Invalid category'),
  query('startDate')
    .optional()
    .isISO8601().withMessage('Invalid start date'),
  query('endDate')
    .optional()
    .isISO8601().withMessage('Invalid end date'),
];
