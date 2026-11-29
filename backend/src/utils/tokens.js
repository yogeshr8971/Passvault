'use strict';

const jwt = require('jsonwebtoken');
const crypto = require('crypto');

/**
 * Generate a JWT access token.
 * @param {{ id: number, email: string, role: string }} payload
 * @returns {string}
 */
function generateAccessToken(payload) {
  return jwt.sign(
    { id: payload.id, email: payload.email, role: payload.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '15m' }
  );
}

/**
 * Verify and decode a JWT access token.
 * @param {string} token
 * @returns {{ id: number, email: string, role: string }}
 * @throws {JsonWebTokenError|TokenExpiredError}
 */
function verifyAccessToken(token) {
  return jwt.verify(token, process.env.JWT_SECRET);
}

/**
 * Generate a cryptographically random refresh token (64 bytes = 128 hex chars).
 * @returns {string} hex string
 */
function generateRefreshToken() {
  return crypto.randomBytes(64).toString('hex');
}

/**
 * Hash a token with SHA-256 for storage in the database.
 * Raw tokens are never stored; only their hashes.
 * @param {string} token
 * @returns {string} hex hash
 */
function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

/**
 * Calculate the expiry date for a refresh token.
 * Supports strings like '7d', '24h', '30m', or plain numbers (days).
 * @returns {Date}
 */
function getRefreshTokenExpiry() {
  const raw = (process.env.REFRESH_TOKEN_EXPIRES_IN || '7d').trim();
  const match = raw.match(/^(\d+)([smhd])?$/i);
  const amount = match ? parseInt(match[1], 10) : 7;
  const unit = (match && match[2] ? match[2].toLowerCase() : 'd');

  const multipliers = {
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000,
  };
  return new Date(Date.now() + amount * (multipliers[unit] || multipliers.d));
}

module.exports = {
  generateAccessToken,
  verifyAccessToken,
  generateRefreshToken,
  hashToken,
  getRefreshTokenExpiry,
};
