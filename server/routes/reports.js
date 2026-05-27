const express = require('express');
const router = express.Router();
const reportController = require('../controllers/reportController');
const { protect } = require('../middleware/auth');
const { exportLimiter } = require('../middleware/rateLimiter');

router.use(protect);

router.get('/monthly', reportController.getMonthlyReport);
router.get('/pdf', exportLimiter, reportController.exportPDF);
router.get('/csv', exportLimiter, reportController.exportCSV);

module.exports = router;
