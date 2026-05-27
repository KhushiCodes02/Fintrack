const mongoose = require('mongoose');
const { TRANSACTION_TYPES, CATEGORIES, RECURRING_INTERVALS, PAYMENT_METHODS } = require('../utils/constants');

const recurringTransactionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User is required'],
      index: true,
    },
    type: {
      type: String,
      required: [true, 'Transaction type is required'],
      enum: {
        values: TRANSACTION_TYPES,
        message: 'Type must be income or expense',
      },
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: {
        values: CATEGORIES,
        message: 'Invalid category',
      },
    },
    amount: {
      type: Number,
      required: [true, 'Amount is required'],
      min: [0.01, 'Amount must be at least 0.01'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [300, 'Description cannot exceed 300 characters'],
      default: '',
    },
    paymentMethod: {
      type: String,
      enum: {
        values: PAYMENT_METHODS,
        message: 'Invalid payment method',
      },
      default: 'Other',
    },
    interval: {
      type: String,
      required: [true, 'Recurring interval is required'],
      enum: {
        values: RECURRING_INTERVALS,
        message: 'Invalid recurring interval',
      },
    },
    nextDate: {
      type: Date,
      required: [true, 'Next date is required'],
    },
    endDate: {
      type: Date,
    },
    occurrences: {
      type: Number,
      default: 0,
    },
    maxOccurrences: {
      type: Number,
      default: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    lastProcessed: Date,
  },
  {
    timestamps: true,
  }
);

recurringTransactionSchema.index({ user: 1, isActive: 1, nextDate: 1 });
recurringTransactionSchema.index({ nextDate: 1, isActive: 1 });

recurringTransactionSchema.methods.calculateNextDate = function () {
  const next = new Date(this.nextDate);
  switch (this.interval) {
    case 'daily':
      next.setDate(next.getDate() + 1);
      break;
    case 'weekly':
      next.setDate(next.getDate() + 7);
      break;
    case 'biweekly':
      next.setDate(next.getDate() + 14);
      break;
    case 'monthly':
      next.setMonth(next.getMonth() + 1);
      break;
    case 'quarterly':
      next.setMonth(next.getMonth() + 3);
      break;
    case 'yearly':
      next.setFullYear(next.getFullYear() + 1);
      break;
  }
  return next;
};

module.exports = mongoose.model('RecurringTransaction', recurringTransactionSchema);
