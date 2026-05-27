const logger = require('../utils/logger');

const requiredVars = [
  'MONGODB_URI',
  'JWT_SECRET',
];

const validateEnv = () => {
  const missing = requiredVars.filter((v) => !process.env[v]);
  if (missing.length > 0) {
    logger.error(`Missing required environment variables: ${missing.join(', ')}`);
    process.exit(1);
  }

  if (process.env.NODE_ENV === 'production' && process.env.JWT_SECRET.length < 32) {
    logger.warn('JWT_SECRET should be at least 32 characters in production');
  }

  logger.info('Environment variables validated');
};

module.exports = { validateEnv };
