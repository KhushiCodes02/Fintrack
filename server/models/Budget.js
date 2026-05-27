const mongoose = require('mongoose');
const { CATEGORIES } = require('../utils/constants');

const budgetSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User is required'],
      index: true,
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: {
        values: CATEGORIES,
        message: 'Invalid category',
      },
    },
    limit: {
      type: Number,
      required: [true, 'Budget limit is required'],
      min: [1, 'Limit must be at least 1'],
    },
    spent: {
      type: Number,
      default: 0,
      min: 0,
    },
    month: {
      type: Number,
      required: true,
      min: 1,
      max: 12,
    },
    year: {
      type: Number,
      required: true,
      min: 2020,
      max: 2100,
    },
    notificationsEnabled: {
      type: Boolean,
      default: true,
    },
    thresholdPercent: {
      type: Number,
      default: 80,
      min: 1,
      max: 100,
    },
  },
  {
    timestamps: true,
  }
);

budgetSchema.index({ user: 1, month: 1, year: 1 });
budgetSchema.index({ user: 1, category: 1, month: 1, year: 1 }, { unique: true });

budgetSchema.virtual('remaining').get(function () {
  return Math.max(0, this.limit - this.spent);
});

budgetSchema.virtual('percentUsed').get(function () {
  if (this.limit <= 0) return 0;
  return Math.min(100, ((this.spent / this.limit) * 100).toFixed(1));
});

budgetSchema.virtual('isExceeded').get(function () {
  return this.spent > this.limit;
});

budgetSchema.methods.updateSpent = async function () {
  const Transaction = mongoose.model('Transaction');
  const start = new Date(this.year, this.month - 1, 1);
  const end = new Date(this.year, this.month, 0, 23, 59, 59, 999);

  const result = await Transaction.aggregate([
    {
      $match: {
        user: this.user,
        category: this.category,
        type: 'expense',
        date: { $gte: start, $lte: end },
      },
    },
    { $group: { _id: null, total: { $sum: '$amount' } } },
  ]);

  this.spent = result[0]?.total || 0;
  return this.save();
};

module.exports = mongoose.model('Budget', budgetSchema);
