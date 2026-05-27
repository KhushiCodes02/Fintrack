const express = require('express');
const router = express.Router();

router.use('/auth', require('./auth'));
router.use('/users', require('./auth'));
router.use('/transactions', require('./transactions'));
router.use('/budgets', require('./budgets'));
router.use('/analytics', require('./analytics'));
router.use('/ai', require('./ai'));
router.use('/notifications', require('./notifications'));
router.use('/goals', require('./goals'));
router.use('/reports', require('./reports'));
router.use('/recurring', require('./recurring'));

router.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'FinTrack AI API is running',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV,
  });
});

module.exports = router;
