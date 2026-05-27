const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analyticsController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.get('/monthly-summary', analyticsController.getMonthlySummary);
router.get('/category-breakdown', analyticsController.getCategoryBreakdown);
router.get('/yearly-trends', analyticsController.getYearlyTrends);
router.get('/income-vs-expense', analyticsController.getIncomeVsExpense);
router.get('/top-categories', analyticsController.getTopCategories);
router.get('/savings', analyticsController.getSavingsAnalytics);

module.exports = router;
