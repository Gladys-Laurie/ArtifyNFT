const { ApolloError } = require('apollo-server-express');

/**
 * Global error handler middleware
 */
const errorHandler = (err, req, res, next) => {
  console.error('Error occurred:', err);

  // Default error response
  let statusCode = 500;
  let message = 'Internal server error';
  let error = 'INTERNAL_ERROR';

  // Handle different types of errors
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = 'Validation failed';
    error = 'VALIDATION_ERROR';
  } else if (err.name === 'CastError') {
    statusCode = 400;
    message = 'Invalid ID format';
    error = 'INVALID_ID';
  } else if (err.name === 'MongoError' && err.code === 11000) {
    statusCode = 409;
    message = 'Duplicate entry';
    error = 'DUPLICATE_ERROR';
  } else if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid token';
    error = 'INVALID_TOKEN';
  } else if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Token expired';
    error = 'TOKEN_EXPIRED';
  } else if (err.name === 'MulterError') {
    statusCode = 400;
    message = 'File upload error';
    error = 'UPLOAD_ERROR';
  } else if (err.statusCode) {
    statusCode = err.statusCode;
    message = err.message;
    error = err.error || 'CUSTOM_ERROR';
  }

  // Log error details in development
  if (process.env.NODE_ENV === 'development') {
    console.error('Error details:', {
      name: err.name,
      message: err.message,
      stack: err.stack,
      statusCode,
      url: req.url,
      method: req.method,
      ip: req.ip,
      userAgent: req.get('User-Agent')
    });
  }

  // Send error response
  res.status(statusCode).json({
    error,
    message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
};

/**
 * Handle async errors in route handlers
 */
const asyncHandler = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

/**
 * Custom error classes
 */
class AppError extends Error {
  constructor(message, statusCode, error = 'CUSTOM_ERROR') {
    super(message);
    this.statusCode = statusCode;
    this.error = error;
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

class ValidationError extends AppError {
  constructor(message, field = null) {
    super(message, 400, 'VALIDATION_ERROR');
    this.field = field;
  }
}

class NotFoundError extends AppError {
  constructor(resource = 'Resource') {
    super(`${resource} not found`, 404, 'NOT_FOUND');
  }
}

class UnauthorizedError extends AppError {
  constructor(message = 'Unauthorized access') {
    super(message, 401, 'UNAUTHORIZED');
  }
}

class ForbiddenError extends AppError {
  constructor(message = 'Access forbidden') {
    super(message, 403, 'FORBIDDEN');
  }
}

class ConflictError extends AppError {
  constructor(message = 'Resource conflict') {
    super(message, 409, 'CONFLICT');
  }
}

class RateLimitError extends AppError {
  constructor(message = 'Too many requests') {
    super(message, 429, 'RATE_LIMIT_EXCEEDED');
  }
}

class FileUploadError extends AppError {
  constructor(message = 'File upload failed') {
    super(message, 400, 'FILE_UPLOAD_ERROR');
  }
}

class BlockchainError extends AppError {
  constructor(message = 'Blockchain operation failed') {
    super(message, 500, 'BLOCKCHAIN_ERROR');
  }
}

class NFTError extends AppError {
  constructor(message = 'NFT operation failed') {
    super(message, 400, 'NFT_ERROR');
  }
}

class AuctionError extends AppError {
  constructor(message = 'Auction operation failed') {
    super(message, 400, 'AUCTION_ERROR');
  }
}

class MarketplaceError extends AppError {
  constructor(message = 'Marketplace operation failed') {
    super(message, 400, 'MARKETPLACE_ERROR');
  }
}

/**
 * GraphQL error formatter
 */
const formatGraphQLError = (err) => {
  console.error('GraphQL Error:', err);

  // Don't expose internal errors in production
  if (process.env.NODE_ENV === 'production') {
    if (err.message.includes('Database')) {
      return new ApolloError('Internal server error', 'INTERNAL_ERROR');
    }
    if (err.message.includes('Network')) {
      return new ApolloError('Network error', 'NETWORK_ERROR');
    }
  }

  // Return original error for known types
  if (err instanceof AppError) {
    return new ApolloError(err.message, err.error, {
      statusCode: err.statusCode,
      field: err.field
    });
  }

  // Handle validation errors
  if (err.name === 'ValidationError') {
    return new ApolloError('Validation failed', 'VALIDATION_ERROR', {
      field: err.field,
      details: err.details
    });
  }

  // Handle authentication errors
  if (err.message.includes('jwt') || err.message.includes('token')) {
    return new ApolloError('Authentication failed', 'AUTHENTICATION_ERROR');
  }

  // Handle authorization errors
  if (err.message.includes('permission') || err.message.includes('forbidden')) {
    return new ApolloError('Access denied', 'AUTHORIZATION_ERROR');
  }

  // Default error
  return new ApolloError(err.message || 'Internal server error', 'INTERNAL_ERROR');
};

/**
 * Error logging utility
 */
const logError = (error, context = {}) => {
  const errorLog = {
    timestamp: new Date().toISOString(),
    error: {
      name: error.name,
      message: error.message,
      stack: error.stack
    },
    context,
    environment: process.env.NODE_ENV
  };

  // Log to console in development
  if (process.env.NODE_ENV === 'development') {
    console.error('Error Log:', JSON.stringify(errorLog, null, 2));
  }

  // In production, you might want to send this to a logging service
  // like Winston, LogRocket, or Sentry
};

/**
 * Handle unhandled promise rejections
 */
const handleUnhandledRejection = (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
  
  logError(new Error(reason), {
    type: 'unhandled_rejection',
    promise: promise.toString()
  });
};

/**
 * Handle uncaught exceptions
 */
const handleUncaughtException = (error) => {
  console.error('Uncaught Exception:', error);
  
  logError(error, {
    type: 'uncaught_exception'
  });

  // Exit the process after logging
  process.exit(1);
};

// Set up global error handlers
process.on('unhandledRejection', handleUnhandledRejection);
process.on('uncaughtException', handleUncaughtException);

module.exports = {
  errorHandler,
  asyncHandler,
  formatGraphQLError,
  logError,
  AppError,
  ValidationError,
  NotFoundError,
  UnauthorizedError,
  ForbiddenError,
  ConflictError,
  RateLimitError,
  FileUploadError,
  BlockchainError,
  NFTError,
  AuctionError,
  MarketplaceError
};
