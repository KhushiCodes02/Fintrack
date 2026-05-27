const cron = require('node-cron');
const User = require('../models/User');
const Notification = require('../models/Notification');
const logger = require('../utils/logger');

const startMonthlyReminderJob = () => {
  cron.schedule('0 9 1 * *', async () => {
    logger.info('Running monthly reminder job...');
    try {
      const users = await User.find({ isActive: true, 'preferences.notifications': true });

      let remindersSent = 0;
      for (const user of users) {
        await Notification.createNotification(
          user._id,
          'reminder',
          '📊 Monthly Financial Review',
          `A new month has started! Review your last month's spending and set your budgets for this month.`,
          { type: 'monthly_reminder' }
        );
        remindersSent++;
      }

      logger.info(`Monthly reminders sent to ${remindersSent} users`);
    } catch (error) {
      logger.error('Monthly reminder job error:', error.message);
    }
  });

  logger.info('Monthly reminder job scheduled (1st of each month at 9 AM)');
};

module.exports = { startMonthlyReminderJob };
