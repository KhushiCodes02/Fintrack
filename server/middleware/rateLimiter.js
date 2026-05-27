const rateLimit = require('express-rate-limit');

const createLimiter = (windowMs, max, message) => {
  return rateLimit({
    windowMs,
    max,
    message: {
      success: false,
      message: message || `Too many requests. Please try again after ${Math.ceil(windowMs / 60000)} minutes.`,
    },
    standardHeaders: true,
    legacyHeaders: false,
  });
};

exports.globalLimiter = createLimiter(
  parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
  parseInt(process.env.RATE_LIMIT_MAX) || 100,
  'Too many requests. Please try again later.'
);

exports.authLimiter = createLimiter(
  15 * 60 * 1000,
  10,
  'Too many authentication attempts. Please try again after 15 minutes.'
);

exports.aiLimiter = createLimiter(
  60 * 60 * 1000,
  30,
  'AI rate limit exceeded. Maximum 30 requests per hour.'
);

exports.exportLimiter = createLimiter(
  60 * 60 * 1000,
  10,
  'Export rate limit exceeded. Maximum 10 exports per hour.'
);
