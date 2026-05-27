const express = require('express');
const router = express.Router();
const aiController = require('../controllers/aiController');
const { protect } = require('../middleware/auth');
const { aiLimiter } = require('../middleware/rateLimiter');

router.use(protect);

router.get('/insights', aiController.getInsights);
router.post('/insights/generate', aiLimiter, aiController.generateInsights);
router.get('/health-score', aiController.getHealthScore);
router.post('/chat', aiLimiter, aiController.chat);
router.get('/predict', aiController.predictExpenses);

module.exports = router;
