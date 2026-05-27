const Transaction = require('../models/Transaction');
const AIInsight = require('../models/AIInsight');
const openaiService = require('../services/openaiService');
const analyticsService = require('../services/analyticsService');
const ApiResponse = require('../utils/ApiResponse');
const { calculateHealthScore } = require('../utils/helpers');
const logger = require('../utils/logger');

exports.getInsights = async (req, res, next) => {
  try {
    const { type, limit = 20 } = req.query;
    const query = { user: req.userId };
    if (type) query.type = type;

    const insights = await AIInsight.find(query)
      .sort({ createdAt: -1 })
      .limit(parseInt(limit));

    ApiResponse.success('Insights retrieved', insights).send(res);
  } catch (error) {
    next(error);
  }
};

exports.generateInsights = async (req, res, next) => {
  try {
    const now = new Date();
    const currYear = now.getFullYear();
    const currMonth = now.getMonth() + 1;
    const prevMonth = currMonth === 1 ? 12 : currMonth - 1;
    const prevYear = currMonth === 1 ? currYear - 1 : currYear;

    const [currSummary, prevSummary, categoryData] = await Promise.all([
      analyticsService.getMonthlySummary(req.userId, currYear, currMonth),
      analyticsService.getMonthlySummary(req.userId, prevYear, prevMonth),
      analyticsService.getCategoryBreakdown(req.userId, currYear, currMonth),
    ]);

    const financialData = {
      currIncome: currSummary.income,
      currExpenses: currSummary.expenses,
      prevIncome: prevSummary.income,
      prevExpenses: prevSummary.expenses,
      categoryData,
      topCategory: categoryData[0]?._id || 'Unknown',
    };

    const aiInsights = await openaiService.generateInsights(financialData);

    const savedInsights = [];
    for (const insight of aiInsights) {
      const saved = await AIInsight.create({
        user: req.userId,
        type: insight.type,
        title: insight.title,
        message: insight.message,
        severity: insight.severity,
        isActionable: insight.type !== 'spending_pattern',
        metadata: financialData,
      });
      savedInsights.push(saved);
    }

    const healthScore = calculateHealthScore(currSummary.income, currSummary.expenses);

    await AIInsight.create({
      user: req.userId,
      type: 'health_score',
      title: 'Financial Health Score',
      message: `Your financial health score is ${healthScore.score}/100 - ${healthScore.level}`,
      severity: healthScore.score >= 70 ? 'success' : healthScore.score >= 40 ? 'warning' : 'danger',
      metadata: healthScore,
    });

    ApiResponse.success('Insights generated', {
      insights: savedInsights,
      healthScore,
      summary: currSummary,
    }).send(res);
  } catch (error) {
    logger.error('AI insight generation error:', error);
    next(error);
  }
};

exports.getHealthScore = async (req, res, next) => {
  try {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth() + 1;

    const summary = await analyticsService.getMonthlySummary(req.userId, year, month);
    const healthScore = calculateHealthScore(summary.income, summary.expenses);

    const lastInsight = await AIInsight.findOne({
      user: req.userId,
      type: 'health_score',
    }).sort({ createdAt: -1 });

    ApiResponse.success('Health score retrieved', {
      ...healthScore,
      income: summary.income,
      expenses: summary.expenses,
      savings: summary.savings,
      lastUpdated: lastInsight?.createdAt || new Date(),
    }).send(res);
  } catch (error) {
    next(error);
  }
};

exports.chat = async (req, res, next) => {
  try {
    const { message } = req.body;
    if (!message) {
      return res.status(400).json({ success: false, message: 'Message is required' });
    }

    const transactions = await Transaction.find({ user: req.userId })
      .sort({ date: -1 })
      .limit(50)
      .lean();

    const reply = await openaiService.chatWithAI(message, transactions);

    ApiResponse.success('Chat response generated', { reply }).send(res);
  } catch (error) {
    next(error);
  }
};

exports.predictExpenses = async (req, res, next) => {
  try {
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const monthlyExpenses = await Transaction.aggregate([
      {
        $match: {
          user: req.userId,
          type: 'expense',
          date: { $gte: sixMonthsAgo },
        },
      },
      {
        $group: {
          _id: { year: { $year: '$date' }, month: { $month: '$date' } },
          total: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    const amounts = monthlyExpenses.map((e) => e.total);
    let predictedNext = 0;

    if (amounts.length >= 3) {
      const avg = amounts.reduce((a, b) => a + b, 0) / amounts.length;
      const trend = (amounts[amounts.length - 1] - amounts[0]) / amounts.length;
      predictedNext = Math.max(0, avg + trend);
    } else if (amounts.length > 0) {
      predictedNext = amounts[amounts.length - 1];
    }

    const nextMonth = new Date();
    nextMonth.setMonth(nextMonth.getMonth() + 1);

    const insight = await AIInsight.create({
      user: req.userId,
      type: 'prediction',
      title: `Expense Prediction for ${nextMonth.toLocaleString('default', { month: 'long' })}`,
      message: `Based on your ${amounts.length} months of spending history, predicted expenses for next month: $${predictedNext.toFixed(2)}`,
      severity: 'info',
      metadata: { predictedAmount: predictedNext, historicalData: monthlyExpenses, monthsAnalyzed: amounts.length },
    });

    ApiResponse.success('Expense prediction generated', {
      predictedAmount: predictedNext,
      historicalData: monthlyExpenses,
      insight,
    }).send(res);
  } catch (error) {
    next(error);
  }
};
