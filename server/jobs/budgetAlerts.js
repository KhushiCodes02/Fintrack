const cron = require('node-cron');
const Budget = require('../models/Budget');
const Notification = require('../models/Notification');
const Transaction = require('../models/Transaction');
const logger = require('../utils/logger');

const startBudgetAlertJob = () => {
  cron.schedule('0 */6 * * *', async () => {
    logger.info('Running budget alert checks...');
    try {
      const now = new Date();
      const month = now.getMonth() + 1;
      const year = now.getFullYear();

      const budgets = await Budget.find({ month, year, notificationsEnabled: true });

      let alertsSent = 0;
      for (const budget of budgets) {
        const start = new Date(year, month - 1, 1);
        const end = new Date(year, month, 0, 23, 59, 59, 999);

        const result = await Transaction.aggregate([
          {
            $match: {
              user: budget.user,
              category: budget.category,
              type: 'expense',
              date: { $gte: start, $lte: end },
            },
          },
          { $group: { _id: null, total: { $sum: '$amount' } } },
        ]);

        const spent = result[0]?.total || 0;
        const pct = budget.limit > 0 ? (spent / budget.limit) * 100 : 0;

        if (pct >= 100) {
          await Notification.createNotification(
            budget.user,
            'budget_alert',
            `Budget Exceeded: ${budget.category}`,
            `You have exceeded your ${budget.category} budget of $${budget.limit.toFixed(2)} (Spent: $${spent.toFixed(2)})`,
            { category: budget.category, limit: budget.limit, spent, month, year }
          );
          alertsSent++;
        } else if (pct >= budget.thresholdPercent) {
          const existingAlert = await Notification.findOne({
            user: budget.user,
            type: 'budget_alert',
            'metadata.category': budget.category,
            'metadata.month': month,
            'metadata.year': year,
            createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
          });

          if (!existingAlert) {
            await Notification.createNotification(
              budget.user,
              'budget_alert',
              `Budget Alert: ${budget.category}`,
              `You have used ${pct.toFixed(0)}% of your ${budget.category} budget ($${spent.toFixed(2)} / $${budget.limit.toFixed(2)})`,
              { category: budget.category, limit: budget.limit, spent, month, year, threshold: budget.thresholdPercent }
            );
            alertsSent++;
          }
        }
      }

      logger.info(`Budget alerts checked. Sent ${alertsSent} new alerts.`);
    } catch (error) {
      logger.error('Budget alert job error:', error.message);
    }
  });

  logger.info('Budget alert job scheduled (every 6 hours)');
};

module.exports = { startBudgetAlertJob };
