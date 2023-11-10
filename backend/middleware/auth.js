const jwt = require('jsonwebtoken');
const { UserService } = require('../services/UserService');

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

/**
 * Authentication middleware for Express routes
 */
const authMiddleware = async (req, res, next) => {
  try {
    const token = extractToken(req);
    
    if (!token) {
      req.user = null;
      return next();
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await UserService.getUserById(decoded.userId);
    
    if (!user) {
      req.user = null;
      return next();
    }

    req.user = user;
    next();
  } catch (error) {
    console.error('Auth middleware error:', error);
    req.user = null;
    next();
  }
};

/**
 * Require authentication middleware
 */
const requireAuth = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      error: 'Authentication required',
      message: 'Please log in to access this resource'
    });
  }
  next();
};

/**
 * Require specific user role middleware
 */
const requireRole = (roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        error: 'Authentication required',
        message: 'Please log in to access this resource'
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        error: 'Insufficient permissions',
        message: 'You do not have permission to access this resource'
      });
    }

    next();
  };
};

/**
 * Require ownership middleware
 */
const requireOwnership = (resourceIdParam = 'id') => {
  return async (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        error: 'Authentication required',
        message: 'Please log in to access this resource'
      });
    }

    try {
      const resourceId = req.params[resourceIdParam];
      const resource = await getResourceById(resourceId);
      
      if (!resource) {
        return res.status(404).json({
          error: 'Resource not found',
          message: 'The requested resource does not exist'
        });
      }

      if (resource.ownerId !== req.user.id && resource.creatorId !== req.user.id) {
        return res.status(403).json({
          error: 'Access denied',
          message: 'You can only access your own resources'
        });
      }

      req.resource = resource;
      next();
    } catch (error) {
      console.error('Ownership middleware error:', error);
      res.status(500).json({
        error: 'Internal server error',
        message: 'An error occurred while checking resource ownership'
      });
    }
  };
};

/**
 * Wallet signature verification middleware
 */
const verifyWalletSignature = async (req, res, next) => {
  try {
    const { address, signature, message } = req.body;
    
    if (!address || !signature || !message) {
      return res.status(400).json({
        error: 'Missing required fields',
        message: 'Address, signature, and message are required'
      });
    }

    // Verify the signature using ethers.js or web3
    const isValidSignature = await verifySignature(address, signature, message);
    
    if (!isValidSignature) {
      return res.status(401).json({
        error: 'Invalid signature',
        message: 'The provided signature is not valid'
      });
    }

    req.walletAddress = address;
    next();
  } catch (error) {
    console.error('Wallet signature verification error:', error);
    res.status(500).json({
      error: 'Signature verification failed',
      message: 'An error occurred while verifying the wallet signature'
    });
  }
};

/**
 * Rate limiting middleware for wallet operations
 */
const walletRateLimit = (maxRequests = 10, windowMs = 15 * 60 * 1000) => {
  const requests = new Map();
  
  return (req, res, next) => {
    const walletAddress = req.walletAddress || req.body.address;
    
    if (!walletAddress) {
      return next();
    }

    const now = Date.now();
    const windowStart = now - windowMs;
    
    // Clean up old entries
    for (const [address, timestamps] of requests.entries()) {
      const validTimestamps = timestamps.filter(timestamp => timestamp > windowStart);
      if (validTimestamps.length === 0) {
        requests.delete(address);
      } else {
        requests.set(address, validTimestamps);
      }
    }

    // Check current wallet's requests
    const walletRequests = requests.get(walletAddress) || [];
    const recentRequests = walletRequests.filter(timestamp => timestamp > windowStart);
    
    if (recentRequests.length >= maxRequests) {
      return res.status(429).json({
        error: 'Too many requests',
        message: `Rate limit exceeded. Maximum ${maxRequests} requests per ${windowMs / 1000 / 60} minutes.`,
        retryAfter: Math.ceil((recentRequests[0] + windowMs - now) / 1000)
      });
    }

    // Add current request
    recentRequests.push(now);
    requests.set(walletAddress, recentRequests);
    
    next();
  };
};

/**
 * Extract token from request headers
 */
const extractToken = (req) => {
  const authHeader = req.headers.authorization;
  
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.substring(7);
  }
  
  return null;
};

/**
 * Generate JWT token for user
 */
const generateToken = (userId, expiresIn = '7d') => {
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn });
};

/**
 * Verify wallet signature (placeholder implementation)
 */
const verifySignature = async (address, signature, message) => {
  // This would typically use ethers.js or web3 to verify the signature
  // For now, we'll return true as a placeholder
  try {
    // const recoveredAddress = ethers.utils.verifyMessage(message, signature);
    // return recoveredAddress.toLowerCase() === address.toLowerCase();
    return true; // Placeholder
  } catch (error) {
    console.error('Signature verification error:', error);
    return false;
  }
};

/**
 * Get resource by ID (placeholder implementation)
 */
const getResourceById = async (resourceId) => {
  // This would typically fetch the resource from the database
  // For now, we'll return a placeholder object
  return {
    id: resourceId,
    ownerId: 'user-id',
    creatorId: 'user-id'
  };
};

/**
 * Middleware to attach user to GraphQL context
 */
const graphqlAuthMiddleware = async (req) => {
  try {
    const token = extractToken(req);
    
    if (!token) {
      return { user: null };
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await UserService.getUserById(decoded.userId);
    
    return { user };
  } catch (error) {
    console.error('GraphQL auth middleware error:', error);
    return { user: null };
  }
};

module.exports = {
  authMiddleware,
  requireAuth,
  requireRole,
  requireOwnership,
  verifyWalletSignature,
  walletRateLimit,
  generateToken,
  graphqlAuthMiddleware
};
