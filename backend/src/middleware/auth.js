'use strict';

const { verifyAccessToken } = require('../utils/tokens');
const userRepository = require('../repositories/user.repository');
const logger = require('../utils/logger');
// Note: auth middleware uses MongoDB via userRepository (no pg dependency)

/**
 * Middleware: authenticate - verify JWT access token.
 * On success, attaches the full user object to req.user.
 * On failure, returns 401.
 */
async function authenticate(req, res, next) {
  try {
    const authHeader = req.headers['authorization'];
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, message: 'Authentication required. No token provided.' });
    }

    const token = authHeader.slice(7);
    const decoded = verifyAccessToken(token);

    // Load the user from DB to get the current status (not just cached JWT data)
    const user = await userRepository.findById(decoded.id);
    if (!user) {
      return res.status(401).json({ success: false, message: 'User account not found or has been deleted.' });
    }

    if (user.status === 'DISABLED') {
      return res.status(403).json({ success: false, message: 'Your account has been disabled. Contact an administrator.' });
    }

    req.user = user;
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ success: false, message: 'Token expired. Please refresh your session.' });
    }
    if (err.name === 'JsonWebTokenError') {
      return res.status(401).json({ success: false, message: 'Invalid token.' });
    }
    logger.error('Authentication middleware error', err);
    return res.status(500).json({ success: false, message: 'Authentication error.' });
  }
}

/**
 * Middleware: requireAdmin - must be used AFTER authenticate.
 * Ensures the authenticated user has the ADMIN role.
 */
function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'ADMIN') {
    return res.status(403).json({ success: false, message: 'Admin access required.' });
  }
  next();
}

/**
 * Check if the authenticated user owns a resource or is an admin.
 * Returns true if authorized, false otherwise.
 *
 * @param {object} reqUser - req.user from authenticate middleware
 * @param {number} resourceUserId - the owner's user_id of the resource
 * @returns {boolean}
 */
function isOwnerOrAdmin(reqUser, resourceUserId) {
  return String(reqUser.id) === String(resourceUserId) || reqUser.role === 'ADMIN';
}

module.exports = { authenticate, requireAdmin, isOwnerOrAdmin };
