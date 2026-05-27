exports.TRANSACTION_TYPES = ['income', 'expense'];

exports.CATEGORIES = [
  'Food',
  'Travel',
  'Shopping',
  'Salary',
  'Bills',
  'Education',
  'Health',
  'Entertainment',
  'Other',
];

exports.CURRENCIES = ['USD', 'EUR', 'GBP', 'INR', 'JPY', 'CAD', 'AUD', 'CNY'];

exports.NOTIFICATION_TYPES = [
  'budget_alert',
  'milestone',
  'reminder',
  'insight',
  'system',
];

exports.AI_INSIGHT_TYPES = [
  'spending_pattern',
  'saving_tip',
  'unusual_spending',
  'prediction',
  'health_score',
  'recommendation',
];

exports.GOAL_CATEGORIES = [
  'Savings',
  'Investment',
  'Emergency Fund',
  'Travel',
  'Education',
  'Shopping',
  'Debt',
  'Other',
];

exports.PAYMENT_METHODS = [
  'Cash',
  'Credit Card',
  'Debit Card',
  'UPI',
  'Net Banking',
  'Wallet',
  'Other',
];

exports.RECURRING_INTERVALS = ['daily', 'weekly', 'biweekly', 'monthly', 'quarterly', 'yearly'];

exports.ROLES = ['user', 'admin'];

exports.PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 20,
  MAX_LIMIT: 100,
};

exports.BCRYPT_SALT_ROUNDS = 12;

exports.OTP_EXPIRY_MINUTES = 10;

exports.HEALTH_SCORE = {
  EXCELLENT: { min: 80, label: 'Excellent' },
  GOOD: { min: 60, label: 'Good' },
  FAIR: { min: 40, label: 'Fair' },
  POOR: { min: 0, label: 'Poor' },
};
