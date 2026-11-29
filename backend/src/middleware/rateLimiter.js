'use strict';

const rateLimit = require('express-rate-limit');

/**
 * Strict rate limiter for login endpoint to prevent brute-force attacks.
 * 10 attempts per 15 minutes per IP.
 */
const loginRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many login attempts from this IP. Please try again after 15 minutes.',
  },
  skipSuccessfulRequests: false,
});

/**
 * General API rate limiter.
 * 200 requests per 15 minutes per IP.
 */
const generalRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests from this IP. Please try again later.',
  },
});

/**
 * Sensitive operation rate limiter (password reveal, etc.)
 * 30 requests per hour per IP.
 */
const sensitiveRateLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many sensitive requests. Please try again later.',
  },
});

module.exports = { loginRateLimiter, generalRateLimiter, sensitiveRateLimiter };
