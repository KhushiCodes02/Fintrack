const mongoose = require('mongoose');
const Transaction = require('../models/Transaction');

class AnalyticsService {
  async getMonthlySummary(userId, year, month) {
    const start = new Date(year, month - 1, 1);
    const end = new Date(year, month, 0, 23, 59, 59, 999);

    const transactions = await Transaction.find({
      user: userId,
      date: { $gte: start, $lte: end },
    }).sort({ date: -1 });

    const income = transactions.filter((t) => t.type === 'income')
      .reduce((s, t) => s + t.amount, 0);
    const expenses = transactions.filter((t) => t.type === 'expense')
      .reduce((s, t) => s + t.amount, 0);

    return { income, expenses, savings: income - expenses, transactionCount: transactions.length };
  }

  async getCategoryBreakdown(userId, year, month) {
    const start = new Date(year, month - 1, 1);
    const end = new Date(year, month, 0, 23, 59, 59, 999);

    return Transaction.aggregate([
      {
        $match: {
          user: new mongoose.Types.ObjectId(userId),
          type: 'expense',
          date: { $gte: start, $lte: end },
        },
      },
      {
        $group: {
          _id: '$category',
          total: { $sum: '$amount' },
          count: { $sum: 1 },
          avgAmount: { $avg: '$amount' },
        },
      },
      { $sort: { total: -1 } },
    ]);
  }

  async getYearlyTrends(userId, year) {
    return Transaction.aggregate([
      {
        $match: {
          user: new mongoose.Types.ObjectId(userId),
          date: {
            $gte: new Date(year, 0, 1),
            $lte: new Date(year, 11, 31, 23, 59, 59, 999),
          },
        },
      },
      {
        $group: {
          _id: {
            month: { $month: '$date' },
            type: '$type',
          },
          total: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.month': 1 } },
    ]);
  }

  async getIncomeVsExpense(userId, months = 6) {
    const start = new Date();
    start.setMonth(start.getMonth() - months);

    return Transaction.aggregate([
      {
        $match: {
          user: new mongoose.Types.ObjectId(userId),
          date: { $gte: start },
        },
      },
      {
        $group: {
          _id: {
            year: { $year: '$date' },
            month: { $month: '$date' },
            type: '$type',
          },
          total: { $sum: '$amount' },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);
  }

  async getTopSpendingCategories(userId, year, month, limit = 5) {
    const start = new Date(year, month - 1, 1);
    const end = new Date(year, month, 0, 23, 59, 59, 999);

    return Transaction.aggregate([
      {
        $match: {
          user: new mongoose.Types.ObjectId(userId),
          type: 'expense',
          date: { $gte: start, $lte: end },
        },
      },
      {
        $group: {
          _id: '$category',
          total: { $sum: '$amount' },
          percentage: { $sum: '$amount' },
        },
      },
      { $sort: { total: -1 } },
      { $limit: limit },
    ]);
  }

  async getSavingsAnalytics(userId, months = 12) {
    const start = new Date();
    start.setMonth(start.getMonth() - months);

    const data = await Transaction.aggregate([
      {
        $match: {
          user: new mongoose.Types.ObjectId(userId),
          date: { $gte: start },
        },
      },
      {
        $group: {
          _id: {
            year: { $year: '$date' },
            month: { $month: '$date' },
            type: '$type',
          },
          total: { $sum: '$amount' },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    const monthlyData = [];
    const now = new Date();
    for (let i = months - 1; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const m = d.getMonth() + 1;
      const y = d.getFullYear();

      const incomeItem = data.find((item) => item._id.year === y && item._id.month === m && item._id.type === 'income');
      const expenseItem = data.find((item) => item._id.year === y && item._id.month === m && item._id.type === 'expense');

      const income = incomeItem?.total || 0;
      const expenses = expenseItem?.total || 0;

      monthlyData.push({
        month: d.toLocaleString('default', { month: 'short' }),
        year: y,
        income,
        expenses,
        savings: income - expenses,
        savingsRate: income > 0 ? ((income - expenses) / income) * 100 : 0,
      });
    }

    return monthlyData;
  }
}

module.exports = new AnalyticsService();
