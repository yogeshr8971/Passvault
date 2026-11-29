'use strict';

const mongoose = require('mongoose');

/**
 * Middleware factory that validates req.body against a Zod schema.
 * Returns 400 with field errors if validation fails.
 */
function validate(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const errors = result.error.errors.map((e) => ({
        field: e.path.join('.'),
        message: e.message,
      }));
      const detail = errors.map((e) => e.message).join(' ');
      return res.status(400).json({
        success: false,
        message: detail || 'Validation failed.',
        errors,
      });
    }
    req.body = result.data;
    next();
  };
}

/**
 * Middleware factory that validates req.query against a Zod schema.
 */
function validateQuery(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.query);
    if (!result.success) {
      const errors = result.error.errors.map((e) => ({
        field: e.path.join('.'),
        message: e.message,
      }));
      return res.status(400).json({
        success: false,
        message: 'Invalid query parameters.',
        errors,
      });
    }
    req.query = result.data;
    next();
  };
}

/**
 * Middleware factory that validates a MongoDB ObjectId route parameter (e.g. :id).
 */
function validateObjectIdParam(paramName = 'id') {
  return (req, res, next) => {
    const raw = req.params[paramName];
    if (!raw || !mongoose.Types.ObjectId.isValid(String(raw))) {
      return res.status(400).json({
        success: false,
        message: `Invalid ${paramName} parameter.`,
      });
    }
    req.params[paramName] = String(raw);
    next();
  };
}

module.exports = {
  validate,
  validateQuery,
  validateObjectIdParam,
  validateIntParam: validateObjectIdParam, // backwards-compatible alias
};
