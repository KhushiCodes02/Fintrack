const crypto = require('crypto');

exports.generateToken = (length = 32) => {
  return crypto.randomBytes(length).toString('hex');
};

exports.generateOTP = (length = 6) => {
  return Math.floor(10 ** (length - 1) + Math.random() * 9 * 10 ** (length - 1)).toString();
};

exports.hashToken = (token) => {
  return crypto.createHash('sha256').update(token).digest('hex');
};

exports.formatCurrency = (amount, currency = 'USD') => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
};

exports.getMonthRange = (year, month) => {
  const start = new Date(year, month - 1, 1);
  const end = new Date(year, month, 0, 23, 59, 59, 999);
  return { start, end };
};

exports.getDateRange = (startDate, endDate) => {
  return {
    start: startDate ? new Date(startDate) : new Date(0),
    end: endDate ? new Date(endDate) : new Date(Date.now()),
  };
};

exports.paginateQuery = (query, page = 1, limit = 20) => {
  const p = Math.max(1, parseInt(page));
  const l = Math.min(100, Math.max(1, parseInt(limit)));
  return {
    skip: (p - 1) * l,
    limit: l,
    page: p,
  };
};

exports.calculateHealthScore = (income, expenses) => {
  if (income <= 0) return { score: 50, level: 'Fair', ratio: 0 };

  const ratio = expenses / income;

  let score;
  let level;

  if (ratio <= 0.3) { score = 90; level = 'Excellent'; }
  else if (ratio <= 0.5) { score = 75; level = 'Good'; }
  else if (ratio <= 0.7) { score = 60; level = 'Fair'; }
  else if (ratio <= 0.9) { score = 40; level = 'Poor'; }
  else { score = 25; level = 'Critical'; }

  return { score, level, ratio };
};

exports.sanitizeUser = (user) => {
  if (!user) return null;
  const obj = user.toObject ? user.toObject() : { ...user };
  delete obj.password;
  delete obj.resetPasswordToken;
  delete obj.resetPasswordExpire;
  delete obj.__v;
  return obj;
};

exports.buildFilterQuery = (filters) => {
  const query = {};
  for (const [key, value] of Object.entries(filters)) {
    if (value !== undefined && value !== null && value !== '') {
      if (key === 'search') {
        query.$or = [
          { description: { $regex: value, $options: 'i' } },
          { category: { $regex: value, $options: 'i' } },
          { note: { $regex: value, $options: 'i' } },
        ];
      } else if (key === 'minAmount') {
        query.amount = { ...query.amount, $gte: parseFloat(value) };
      } else if (key === 'maxAmount') {
        query.amount = { ...query.amount, $lte: parseFloat(value) };
      } else if (key === 'startDate') {
        query.date = { ...query.date, $gte: new Date(value) };
      } else if (key === 'endDate') {
        query.date = { ...query.date, $lte: new Date(value) };
      } else {
        query[key] = value;
      }
    }
  }
  return query;
};
