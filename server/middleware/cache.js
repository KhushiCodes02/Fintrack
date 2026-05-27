const NodeCache = require('node-cache');

const cache = new NodeCache({
  stdTTL: 300,
  checkperiod: 60,
  useClones: false,
});

const cacheMiddleware = (duration = 300) => {
  return (req, res, next) => {
    const key = `__cache__${req.originalUrl || req.url}`;
    const cachedBody = cache.get(key);

    if (cachedBody) {
      return res.json(cachedBody);
    }

    const originalJson = res.json.bind(res);
    res.json = (body) => {
      cache.set(key, body, duration);
      originalJson(body);
    };
    next();
  };
};

const clearCache = (pattern) => {
  const keys = cache.keys();
  keys.forEach((key) => {
    if (pattern ? key.includes(pattern) : true) {
      cache.del(key);
    }
  });
};

const invalidateUserCache = (userId) => {
  clearCache(userId.toString());
};

module.exports = { cache, cacheMiddleware, clearCache, invalidateUserCache };
