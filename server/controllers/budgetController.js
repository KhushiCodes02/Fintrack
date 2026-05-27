const Budget = require('../models/Budget');
const Transaction = require('../models/Transaction');
const Notification = require('../models/Notification');
const ApiResponse = require('../utils/ApiResponse');
const ApiError = require('../utils/ApiError');
const cacheService = require('../services/cacheService');

exports.list = async (req, res, next) => {
  try {
    const now = new Date();
    const month = parseInt(req.query.month) || now.getMonth() + 1;
    const year = parseInt(req.query.year) || now.getFullYear();

    const budgets = await Budget.find({ user: req.userId, month, year }).lean();

    const budgetsWithSpent = await Promise.all(
      budgets.map(async (budget) => {
        const start = new Date(year, month - 1, 1);
        const end = new Date(year, month, 0, 23, 59, 59, 999);

        const result = await Transaction.aggregate([
          {
            $match: {
              user: req.userId,
              category: budget.category,
              type: 'expense',
              date: { $gte: start, $lte: end },
            },
          },
          { $group: { _id: null, total: { $sum: '$amount' } } },
        ]);

        const spent = result[0]?.total || 0;

        return {
          ...budget,
          spent,
          remaining: Math.max(0, budget.limit - spent),
          percentUsed: budget.limit > 0 ? Math.min(100, ((spent / budget.limit) * 100).toFixed(1)) : 0,
          isExceeded: spent > budget.limit,
        };
      })
    );

    ApiResponse.success('Budgets retrieved', budgetsWithSpent).send(res);
  } catch (error) {
    next(error);
  }
};

exports.create = async (req, res, next) => {
  try {
    const { category, limit, month, year, thresholdPercent, notificationsEnabled } = req.body;

    const existing = await Budget.findOne({ user: req.userId, category, month, year });
    if (existing) {
      throw ApiError.conflict(`Budget already exists for ${category} in ${month}/${year}`);
    }

    const budget = await Budget.create({
      user: req.userId,
      category,
      limit,
      month,
      year,
      thresholdPercent: thresholdPercent || 80,
      notificationsEnabled: notificationsEnabled !== false,
    });

    await budget.updateSpent();
    cacheService.invalidateUserPattern(req.userId);

    res.status(201).json({
      success: true,
      message: 'Budget created successfully',
      data: budget,
    });
  } catch (error) {
    next(error);
  }
};

exports.update = async (req, res, next) => {
  try {
    const budget = await Budget.findOneAndUpdate(
      { _id: req.params.id, user: req.userId },
      req.body,
      { new: true, runValidators: true }
    );

    if (!budget) throw ApiError.notFound('Budget not found');

    if (req.body.limit) {
      await budget.updateSpent();
    }

    cacheService.invalidateUserPattern(req.userId);
    ApiResponse.success('Budget updated', budget).send(res);
  } catch (error) {
    next(error);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const budget = await Budget.findOneAndDelete({ _id: req.params.id, user: req.userId });
    if (!budget) throw ApiError.notFound('Budget not found');

    cacheService.invalidateUserPattern(req.userId);
    ApiResponse.success('Budget deleted').send(res);
  } catch (error) {
    next(error);
  }
};

exports.checkBudgetAlerts = async (userId, category, month, year) => {
  try {
    const budget = await Budget.findOne({ user: userId, category, month, year });
    if (!budget || !budget.notificationsEnabled) return;

    await budget.updateSpent();

    const pct = budget.limit > 0 ? (budget.spent / budget.limit) * 100 : 0;

    if (pct >= 100) {
      await Notification.createNotification(
        userId,
        'budget_alert',
        `Budget Exceeded: ${category}`,
        `You have exceeded your ${category} budget of $${budget.limit.toFixed(2)} (Spent: $${budget.spent.toFixed(2)})`,
        { category: budget.category, limit: budget.limit, spent: budget.spent, month, year }
      );
    } else if (pct >= budget.thresholdPercent) {
      await Notification.createNotification(
        userId,
        'budget_alert',
        `Budget Alert: ${category}`,
        `You have used ${pct.toFixed(0)}% of your ${category} budget ($${budget.spent.toFixed(2)} / $${budget.limit.toFixed(2)})`,
        { category: budget.category, limit: budget.limit, spent: budget.spent, month, year, threshold: budget.thresholdPercent }
      );
    }
  } catch (error) {
    console.error('Budget alert error:', error.message);
  }
};
