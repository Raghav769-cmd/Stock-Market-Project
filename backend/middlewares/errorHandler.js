// middlewares/errorHandler.js
const logger = require('../utils/logger');
const { HTTP_STATUS } = require('../config/constants');

// Global error handler middleware
const errorHandler = (err, req, res, next) => {
  logger.error('Error occurred:', err.message);

  // Default error response
  const response = {
    error: err.message || 'Internal Server Error',
    status: err.status || HTTP_STATUS.INTERNAL_SERVER_ERROR,
  };

  // Add stack trace in development
  if (process.env.NODE_ENV === 'development') {
    response.stack = err.stack;
  }

  res.status(response.status).json(response);
};

// Async handler wrapper
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = {
  errorHandler,
  asyncHandler,
};
