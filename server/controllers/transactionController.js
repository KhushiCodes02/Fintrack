const Transaction = require('../models/Transaction');
const Budget = require('../models/Budget');
const ApiResponse = require('../utils/ApiResponse');
const ApiError = require('../utils/ApiError');
const { buildFilterQuery, paginateQuery } = require('../utils/helpers');
const cacheService = require('../services/cacheService');
const logger = require('../utils/logger');

exports.list = async (req, res, next) => {
  try {
    const { page, limit } = paginateQuery(req.query.page, req.query.limit);

    const filters = { user: req.userId };
    const allowedFilters = ['type', 'category', 'startDate', 'endDate', 'search', 'minAmount', 'maxAmount'];
    allowedFilters.forEach((key) => {
      if (req.query[key]) filters[key] = req.query[key];
    });

    const query = buildFilterQuery(filters);
    const sortField = req.query.sortBy || 'date';
    const sortOrder = req.query.sortOrder === 'asc' ? 1 : -1;

    const [transactions, total] = await Promise.all([
      Transaction.find(query)
        .sort({ [sortField]: sortOrder })
        .skip(page - 1 * limit)
        .limit(limit),
      Transaction.countDocuments(query),
    ]);

    res.json({
      success: true,
      transactions,
      total,
      page,
      pages: Math.ceil(total / limit),
      limit,
    });
  } catch (error) {
    next(error);
  }
};

exports.getById = async (req, res, next) => {
  try {
    const transaction = await Transaction.findOne({ _id: req.params.id, user: req.userId });
    if (!transaction) throw ApiError.notFound('Transaction not found');
    ApiResponse.success('Transaction retrieved', transaction).send(res);
  } catch (error) {
    next(error);
  }
};

exports.create = async (req, res, next) => {
  try {
    const transaction = await Transaction.create({
      ...req.body,
      user: req.userId,
    });

    cacheService.invalidateUserPattern(req.userId);

    if (transaction.type === 'expense') {
      this._updateBudgetSpent(req.userId, transaction.category, transaction.date);
    }

    res.status(201).json({
      success: true,
      message: 'Transaction created successfully',
      data: transaction,
    });
  } catch (error) {
    next(error);
  }
};

exports.update = async (req, res, next) => {
  try {
    const transaction = await Transaction.findOneAndUpdate(
      { _id: req.params.id, user: req.userId },
      req.body,
      { new: true, runValidators: true }
    );

    if (!transaction) throw ApiError.notFound('Transaction not found');

    cacheService.invalidateUserPattern(req.userId);
    ApiResponse.success('Transaction updated', transaction).send(res);
  } catch (error) {
    next(error);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const transaction = await Transaction.findOneAndDelete({
      _id: req.params.id,
      user: req.userId,
    });

    if (!transaction) throw ApiError.notFound('Transaction not found');

    cacheService.invalidateUserPattern(req.userId);
    ApiResponse.success('Transaction deleted').send(res);
  } catch (error) {
    next(error);
  }
};

exports.getSummary = async (req, res, next) => {
  try {
    const now = new Date();
    const year = parseInt(req.query.year) || now.getFullYear();
    const month = parseInt(req.query.month) || now.getMonth() + 1;

    const start = new Date(year, month - 1, 1);
    const end = new Date(year, month, 0, 23, 59, 59, 999);

    const cacheKey = `summary:${req.userId}:${year}:${month}`;
    const cached = cacheService.get(cacheKey);
    if (cached) return ApiResponse.success('Summary retrieved', cached).send(res);

    const [incomeData, expenseData, categoryData, recent] = await Promise.all([
      Transaction.aggregate([
        { $match: { user: req.userId, type: 'income', date: { $gte: start, $lte: end } } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),
      Transaction.aggregate([
        { $match: { user: req.userId, type: 'expense', date: { $gte: start, $lte: end } } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),
      Transaction.aggregate([
        { $match: { user: req.userId, type: 'expense', date: { $gte: start, $lte: end } } },
        { $group: { _id: '$category', total: { $sum: '$amount' }, count: { $sum: 1 } } },
        { $sort: { total: -1 } },
      ]),
      Transaction.find({ user: req.userId }).sort({ date: -1 }).limit(5).lean(),
    ]);

    const income = incomeData[0]?.total || 0;
    const expenses = expenseData[0]?.total || 0;

    const summary = { income, expenses, savings: income - expenses, categoryBreakdown: categoryData, recentTransactions: recent };

    cacheService.set(cacheKey, summary, 120);
    ApiResponse.success('Summary retrieved', summary).send(res);
  } catch (error) {
    next(error);
  }
};

exports.getMonthlyData = async (req, res, next) => {
  try {
    const year = parseInt(req.query.year) || new Date().getFullYear();

    const data = await Transaction.aggregate([
      {
        $match: {
          user: req.userId,
          date: { $gte: new Date(year, 0, 1), $lte: new Date(year, 11, 31, 23, 59, 59, 999) },
        },
      },
      {
        $group: {
          _id: { month: { $month: '$date' }, type: '$type' },
          total: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.month': 1 } },
    ]);

    ApiResponse.success('Monthly data retrieved', data).send(res);
  } catch (error) {
    next(error);
  }
};

exports._updateBudgetSpent = async (userId, category, date) => {
  try {
    const d = new Date(date);
    const month = d.getMonth() + 1;
    const year = d.getFullYear();

    const budget = await Budget.findOne({ user: userId, category, month, year });
    if (budget) {
      await budget.updateSpent();
    }
  } catch (error) {
    logger.error('Budget spent update error:', error.message);
  }
};
