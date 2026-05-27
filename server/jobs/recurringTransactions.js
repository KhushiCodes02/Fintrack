const cron = require('node-cron');
const recurringController = require('../controllers/recurringController');
const logger = require('../utils/logger');

const startRecurringTransactionJob = () => {
  cron.schedule('0 0 * * *', async () => {
    logger.info('Running recurring transactions job...');
    try {
      const result = await recurringController.processRecurring();
      logger.info(`Recurring transactions processed: ${result.processed}`);
    } catch (error) {
      logger.error('Recurring transactions job error:', error.message);
    }
  });

  logger.info('Recurring transactions job scheduled (daily at midnight)');
};

module.exports = { startRecurringTransactionJob };
