const rateLimit = require('express-rate-limit');
const RedisStore = require('rate-limit-redis');
const Redis = require('ioredis');

// Redis client for rate limiting (optional)
const redis = new Redis({
  host: process.env.REDIS_HOST || 'localhost',
  port: process.env.REDIS_PORT || 6379,
  password: process.env.REDIS_PASSWORD,
  retryDelayOnFailover: 100,
  enableReadyCheck: false,
  maxRetriesPerRequest: null
});

// Default rate limiter
const defaultLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: {
    error: 'Too many requests',
    message: 'Too many requests from this IP, please try again later.',
    retryAfter: 15 * 60 // seconds
  },
  standardHeaders: true,
  legacyHeaders: false,
  store: new RedisStore({
    sendCommand: (...args) => redis.call(...args),
  }),
  keyGenerator: (req) => {
    // Use user ID if authenticated, otherwise use IP
    return req.user ? `user:${req.user.id}` : `ip:${req.ip}`;
  }
});

// Strict rate limiter for sensitive operations
const strictLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // limit each IP to 10 requests per windowMs
  message: {
    error: 'Too many requests',
    message: 'Too many sensitive requests from this IP, please try again later.',
    retryAfter: 15 * 60
  },
  standardHeaders: true,
  legacyHeaders: false,
  store: new RedisStore({
    sendCommand: (...args) => redis.call(...args),
  }),
  keyGenerator: (req) => {
    return req.user ? `strict:user:${req.user.id}` : `strict:ip:${req.ip}`;
  }
});

// Wallet operations rate limiter
const walletLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 5, // limit each wallet to 5 operations per minute
  message: {
    error: 'Too many wallet operations',
    message: 'Too many wallet operations, please try again later.',
    retryAfter: 60
  },
  standardHeaders: true,
  legacyHeaders: false,
  store: new RedisStore({
    sendCommand: (...args) => redis.call(...args),
  }),
  keyGenerator: (req) => {
    const walletAddress = req.walletAddress || req.body.address || req.body.walletAddress;
    return walletAddress ? `wallet:${walletAddress.toLowerCase()}` : `ip:${req.ip}`;
  }
});

// API key rate limiter
const apiKeyLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 1000, // limit each API key to 1000 requests per minute
  message: {
    error: 'API rate limit exceeded',
    message: 'API rate limit exceeded, please try again later.',
    retryAfter: 60
  },
  standardHeaders: true,
  legacyHeaders: false,
  store: new RedisStore({
    sendCommand: (...args) => redis.call(...args),
  }),
  keyGenerator: (req) => {
    const apiKey = req.headers['x-api-key'] || req.query.apiKey;
    return apiKey ? `api:${apiKey}` : `ip:${req.ip}`;
  }
});

// Upload rate limiter
const uploadLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 10, // limit each IP to 10 uploads per minute
  message: {
    error: 'Upload rate limit exceeded',
    message: 'Too many uploads, please try again later.',
    retryAfter: 60
  },
  standardHeaders: true,
  legacyHeaders: false,
  store: new RedisStore({
    sendCommand: (...args) => redis.call(...args),
  }),
  keyGenerator: (req) => {
    return req.user ? `upload:user:${req.user.id}` : `upload:ip:${req.ip}`;
  }
});

// Authentication rate limiter
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // limit each IP to 5 auth attempts per windowMs
  message: {
    error: 'Too many authentication attempts',
    message: 'Too many authentication attempts, please try again later.',
    retryAfter: 15 * 60
  },
  standardHeaders: true,
  legacyHeaders: false,
  store: new RedisStore({
    sendCommand: (...args) => redis.call(...args),
  }),
  keyGenerator: (req) => {
    return `auth:ip:${req.ip}`;
  },
  skipSuccessfulRequests: true // Don't count successful requests
});

// Password reset rate limiter
const passwordResetLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 3, // limit each IP to 3 password reset attempts per hour
  message: {
    error: 'Too many password reset attempts',
    message: 'Too many password reset attempts, please try again later.',
    retryAfter: 60 * 60
  },
  standardHeaders: true,
  legacyHeaders: false,
  store: new RedisStore({
    sendCommand: (...args) => redis.call(...args),
  }),
  keyGenerator: (req) => {
    return `password-reset:ip:${req.ip}`;
  }
});

// NFT creation rate limiter
const nftCreationLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 50, // limit each user to 50 NFT creations per hour
  message: {
    error: 'NFT creation rate limit exceeded',
    message: 'Too many NFT creations, please try again later.',
    retryAfter: 60 * 60
  },
  standardHeaders: true,
  legacyHeaders: false,
  store: new RedisStore({
    sendCommand: (...args) => redis.call(...args),
  }),
  keyGenerator: (req) => {
    return req.user ? `nft-creation:user:${req.user.id}` : `nft-creation:ip:${req.ip}`;
  }
});

// Auction bidding rate limiter
const biddingLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 20, // limit each user to 20 bids per minute
  message: {
    error: 'Bidding rate limit exceeded',
    message: 'Too many bids, please try again later.',
    retryAfter: 60
  },
  standardHeaders: true,
  legacyHeaders: false,
  store: new RedisStore({
    sendCommand: (...args) => redis.call(...args),
  }),
  keyGenerator: (req) => {
    return req.user ? `bidding:user:${req.user.id}` : `bidding:ip:${req.ip}`;
  }
});

// Custom rate limiter factory
const createRateLimiter = (options) => {
  return rateLimit({
    windowMs: options.windowMs || 15 * 60 * 1000,
    max: options.max || 100,
    message: options.message || {
      error: 'Rate limit exceeded',
      message: 'Too many requests, please try again later.'
    },
    standardHeaders: true,
    legacyHeaders: false,
    store: new RedisStore({
      sendCommand: (...args) => redis.call(...args),
    }),
    keyGenerator: options.keyGenerator || ((req) => {
      return req.user ? `custom:user:${req.user.id}` : `custom:ip:${req.ip}`;
    }),
    ...options
  });
};

// Rate limiter for specific endpoints
const endpointLimiters = {
  '/api/auth/login': authLimiter,
  '/api/auth/register': authLimiter,
  '/api/auth/forgot-password': passwordResetLimiter,
  '/api/nfts': nftCreationLimiter,
  '/api/auctions/bid': biddingLimiter,
  '/api/upload': uploadLimiter,
  '/api/wallet': walletLimiter
};

// Apply rate limiting based on endpoint
const applyRateLimit = (req, res, next) => {
  const path = req.path;
  
  // Find matching endpoint limiter
  for (const [endpoint, limiter] of Object.entries(endpointLimiters)) {
    if (path.startsWith(endpoint)) {
      return limiter(req, res, next);
    }
  }
  
  // Apply default limiter for other endpoints
  return defaultLimiter(req, res, next);
};

// Rate limiter bypass for trusted IPs
const bypassRateLimit = (req, res, next) => {
  const trustedIPs = process.env.TRUSTED_IPS ? 
    process.env.TRUSTED_IPS.split(',') : [];
  
  if (trustedIPs.includes(req.ip)) {
    return next();
  }
  
  return applyRateLimit(req, res, next);
};

// Clean up old rate limit entries
const cleanupRateLimits = () => {
  // This would typically be handled by Redis TTL, but we can add cleanup logic here
  setInterval(() => {
    // Cleanup logic if needed
  }, 60 * 60 * 1000); // Run every hour
};

module.exports = {
  defaultLimiter,
  strictLimiter,
  walletLimiter,
  apiKeyLimiter,
  uploadLimiter,
  authLimiter,
  passwordResetLimiter,
  nftCreationLimiter,
  biddingLimiter,
  createRateLimiter,
  applyRateLimit,
  bypassRateLimit,
  cleanupRateLimits
};
