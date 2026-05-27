const mongoose = require('mongoose');
const { GOAL_CATEGORIES } = require('../utils/constants');

const financialGoalSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User is required'],
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Goal title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [100, 'Title cannot exceed 100 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters'],
      default: '',
    },
    targetAmount: {
      type: Number,
      required: [true, 'Target amount is required'],
      min: [1, 'Target amount must be at least 1'],
    },
    currentAmount: {
      type: Number,
      default: 0,
      min: 0,
    },
    deadline: {
      type: Date,
    },
    category: {
      type: String,
      enum: {
        values: GOAL_CATEGORIES,
        message: 'Invalid goal category',
      },
      default: 'Savings',
    },
    icon: {
      type: String,
      default: '🎯',
    },
    color: {
      type: String,
      default: '#6366f1',
    },
    isCompleted: {
      type: Boolean,
      default: false,
      index: true,
    },
    completedAt: Date,
  },
  {
    timestamps: true,
  }
);

financialGoalSchema.index({ user: 1, isCompleted: 1 });
financialGoalSchema.index({ user: 1, deadline: 1 });

financialGoalSchema.virtual('progress').get(function () {
  if (this.targetAmount <= 0) return 0;
  return Math.min(100, ((this.currentAmount / this.targetAmount) * 100).toFixed(1));
});

financialGoalSchema.virtual('remainingAmount').get(function () {
  return Math.max(0, this.targetAmount - this.currentAmount);
});

financialGoalSchema.virtual('daysRemaining').get(function () {
  if (!this.deadline) return null;
  const now = new Date();
  const deadline = new Date(this.deadline);
  return Math.max(0, Math.ceil((deadline - now) / (1000 * 60 * 60 * 24)));
});

financialGoalSchema.pre('save', function (next) {
  if (this.currentAmount >= this.targetAmount && !this.isCompleted) {
    this.isCompleted = true;
    this.completedAt = new Date();
  }
  next();
});

module.exports = mongoose.model('FinancialGoal', financialGoalSchema);
