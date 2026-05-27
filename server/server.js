const dotenv = require('dotenv');

dotenv.config();

const http = require('http');
const { Server } = require('socket.io');
const app = require('./app');
const connectDB = require('./config/db');
const { validateEnv } = require('./config/env');
const { setupSocket } = require('./sockets');
const { startRecurringTransactionJob } = require('./jobs/recurringTransactions');
const { startBudgetAlertJob } = require('./jobs/budgetAlerts');
const { startMonthlyReminderJob } = require('./jobs/monthlyReports');
const logger = require('./utils/logger');

// ─── Validate Environment ───
validateEnv();

// ─── Connect to MongoDB ───
connectDB();

// ─── Create HTTP Server ───
const server = http.createServer(app);

// ─── Setup Socket.io ───
const io = new Server(server, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    methods: ['GET', 'POST'],
    credentials: true,
  },
  pingTimeout: 60000,
  pingInterval: 25000,
});

setupSocket(io);
app.set('io', io);

// ─── Start Scheduled Jobs ───
if (process.env.NODE_ENV !== 'test') {
  startRecurringTransactionJob();
  startBudgetAlertJob();
  startMonthlyReminderJob();
}

// ─── Start Server ───
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  logger.info(`FinTrack AI server running on port ${PORT} in ${process.env.NODE_ENV || 'development'} mode`);
  logger.info(`Health check: http://localhost:${PORT}/api/health`);
});

// ─── Graceful Shutdown ───
const gracefulShutdown = (signal) => {
  logger.info(`${signal} received. Shutting down gracefully...`);
  server.close(() => {
    logger.info('HTTP server closed');
    mongoose.connection.close(false).then(() => {
      logger.info('MongoDB connection closed');
      process.exit(0);
    });
  });

  setTimeout(() => {
    logger.error('Forced shutdown after timeout');
    process.exit(1);
  }, 30000);
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

process.on('unhandledRejection', (err) => {
  logger.error('Unhandled Promise Rejection:', err.message);
});

process.on('uncaughtException', (err) => {
  logger.error('Uncaught Exception:', err.message);
  process.exit(1);
});

module.exports = server;
