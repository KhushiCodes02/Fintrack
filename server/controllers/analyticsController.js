const analyticsService = require('../services/analyticsService');
const ApiResponse = require('../utils/ApiResponse');

exports.getMonthlySummary = async (req, res, next) => {
  try {
    const now = new Date();
    const year = parseInt(req.query.year) || now.getFullYear();
    const month = parseInt(req.query.month) || now.getMonth() + 1;

    const summary = await analyticsService.getMonthlySummary(req.userId, year, month);
    ApiResponse.success('Monthly summary retrieved', summary).send(res);
  } catch (error) {
    next(error);
  }
};

exports.getCategoryBreakdown = async (req, res, next) => {
  try {
    const now = new Date();
    const year = parseInt(req.query.year) || now.getFullYear();
    const month = parseInt(req.query.month) || now.getMonth() + 1;

    const breakdown = await analyticsService.getCategoryBreakdown(req.userId, year, month);
    ApiResponse.success('Category breakdown retrieved', breakdown).send(res);
  } catch (error) {
    next(error);
  }
};

exports.getYearlyTrends = async (req, res, next) => {
  try {
    const year = parseInt(req.query.year) || new Date().getFullYear();
    const trends = await analyticsService.getYearlyTrends(req.userId, year);
    ApiResponse.success('Yearly trends retrieved', trends).send(res);
  } catch (error) {
    next(error);
  }
};

exports.getIncomeVsExpense = async (req, res, next) => {
  try {
    const months = parseInt(req.query.months) || 6;
    const data = await analyticsService.getIncomeVsExpense(req.userId, months);
    ApiResponse.success('Income vs expense data retrieved', data).send(res);
  } catch (error) {
    next(error);
  }
};

exports.getTopCategories = async (req, res, next) => {
  try {
    const now = new Date();
    const year = parseInt(req.query.year) || now.getFullYear();
    const month = parseInt(req.query.month) || now.getMonth() + 1;
    const limit = parseInt(req.query.limit) || 5;

    const categories = await analyticsService.getTopSpendingCategories(req.userId, year, month, limit);
    ApiResponse.success('Top spending categories retrieved', categories).send(res);
  } catch (error) {
    next(error);
  }
};

exports.getSavingsAnalytics = async (req, res, next) => {
  try {
    const months = parseInt(req.query.months) || 12;
    const data = await analyticsService.getSavingsAnalytics(req.userId, months);
    ApiResponse.success('Savings analytics retrieved', data).send(res);
  } catch (error) {
    next(error);
  }
};
