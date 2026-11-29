'use strict';

const logger = require('../utils/logger');

/**
 * Centralized error handling middleware.
 * Must be registered LAST in Express middleware chain.
 * Never exposes stack traces or internal errors to clients in production.
 */
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  // Expected 401 on initial unauthenticated /auth/refresh check does not need an error stack trace
  const isExpectedRefresh401 = err.statusCode === 401 && req.originalUrl?.includes('/auth/refresh');
  if (!isExpectedRefresh401) {
    logger.error(`${req.method} ${req.path} → ${err.message}`, err.statusCode && err.statusCode < 500 ? undefined : err);
  }

  // JWT errors (should normally be handled in auth middleware, but catch here too)
  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({ success: false, message: 'Token expired.' });
  }
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({ success: false, message: 'Invalid token.' });
  }

  // Zod validation errors
  if (err.name === 'ZodError') {
    return res.status(400).json({
      success: false,
      message: 'Validation failed.',
      errors: err.errors.map((e) => ({ field: e.path.join('.'), message: e.message })),
    });
  }

  // MongoDB duplicate key error
  if (err.code === 11000) {
    const fields = Object.keys(err.keyPattern || {});
    const message = fields.includes('email')
      ? 'An account with this email already exists.'
      : 'A record with this value already exists.';
    return res.status(409).json({ success: false, message });
  }

  // MongoDB / network connection errors
  if (err.name === 'MongoNetworkError' || err.name === 'MongoServerSelectionError') {
    return res.status(503).json({ success: false, message: 'Database temporarily unavailable. Please try again shortly.' });
  }

  // HTTP status from thrown errors
  if (err.statusCode) {
    return res.status(err.statusCode).json({ success: false, message: err.message });
  }

  // Generic internal server error — never expose details in production
  const isProd = process.env.NODE_ENV === 'production';
  return res.status(500).json({
    success: false,
    message: isProd ? 'An internal server error occurred.' : err.message,
  });
}

/**
 * Create an HTTP error with a status code.
 * @param {number} statusCode
 * @param {string} message
 */
function createError(statusCode, message) {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
}

module.exports = { errorHandler, createError };
