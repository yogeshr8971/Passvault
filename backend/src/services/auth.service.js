'use strict';

const crypto = require('crypto');
const userRepo = require('../repositories/user.repository');
const refreshTokenRepo = require('../repositories/refreshToken.repository');
const settingsRepo = require('../repositories/settings.repository');
const PasswordResetToken = require('../models/PasswordResetToken');
const emailService = require('./email.service');
const { hashPassword, verifyPassword } = require('../utils/hashing');
const { generateAccessToken, generateRefreshToken, hashToken, getRefreshTokenExpiry } = require('../utils/tokens');
const { createError } = require('../middleware/errorHandler');

function sanitizeUser(user) {
  if (!user) return null;
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    status: user.status,
    isVerified: Boolean(user.is_verified),
    createdAt: user.created_at,
    lastLogin: user.last_login,
  };
}

function generateSixDigitCode() {
  return String(crypto.randomInt(100000, 1000000));
}

async function getSecurityLimits() {
  const settings = await settingsRepo.getMap();
  const maxAttempts = parseInt(settings.max_login_attempts || process.env.MAX_LOGIN_ATTEMPTS || '5', 10) || 5;
  const lockoutMinutes = parseInt(settings.lockout_duration_minutes || process.env.LOCKOUT_DURATION_MINUTES || '15', 10) || 15;
  return { maxAttempts, lockoutMinutes, settings };
}

async function getPublicConfig() {
  const settings = await settingsRepo.getMap();
  return {
    siteName: settings.site_name || 'PassVault',
    clipboardClearSeconds: parseInt(settings.clipboard_clear_seconds, 10) || 30,
    allowPasswordReset: settings.allow_password_reset !== 'false',
  };
}

async function issueSessionTokens(user) {
  const accessToken = generateAccessToken({ id: user.id, email: user.email, role: user.role });
  const rawRefreshToken = generateRefreshToken();
  const hashedRefresh = hashToken(rawRefreshToken);
  const expiresAt = getRefreshTokenExpiry();

  await refreshTokenRepo.create({
    userId: user.id,
    tokenHash: hashedRefresh,
    expiresAt,
  });

  return { accessToken, refreshToken: rawRefreshToken };
}

/**
 * Register a new USER account and send a 6-digit verification code via Brevo SMTP.
 * Verification is required on signup only.
 */
async function register({ name, email, password }, ipAddress) {
  const normalizedEmail = String(email).trim().toLowerCase();
  const existing = await userRepo.findByEmail(normalizedEmail);

  if (existing && existing.is_verified) {
    throw createError(409, 'An account with this email already exists.');
  }

  const passwordHash = await hashPassword(password);
  const code = generateSixDigitCode();
  const codeHash = hashToken(code);
  const expiresAt = new Date(Date.now() + 2 * 60 * 1000); // 2 minutes

  let user;
  if (existing && !existing.is_verified) {
    user = await userRepo.update(existing.id, {
      name: name.trim(),
      passwordHash,
      verificationCodeHash: codeHash,
      verificationCodeExpiresAt: expiresAt,
    });
  } else {
    user = await userRepo.create({
      name: name.trim(),
      email: normalizedEmail,
      passwordHash,
      role: 'USER',
      status: 'ACTIVE',
      isVerified: false,
      verificationCodeHash: codeHash,
      verificationCodeExpiresAt: expiresAt,
    });
  }

  await emailService.sendVerificationCodeEmail(normalizedEmail, name.trim(), code);

  return {
    email: normalizedEmail,
    requiresVerification: true,
    expiresInSeconds: 120,
    message: 'Verification code sent to your email. Please enter the 6-digit code to activate your account.',
  };
}

/**
 * Verify signup 6-digit code and log the user in.
 */
async function verifyEmail({ email, code }, ipAddress) {
  const normalizedEmail = String(email).trim().toLowerCase();
  const user = await userRepo.findByEmail(normalizedEmail);

  if (!user) {
    throw createError(404, 'Account not found.');
  }

  if (user.is_verified) {
    throw createError(400, 'Email is already verified. Please sign in.');
  }

  if (
    !user.verification_code_hash ||
    !user.verification_code_expires_at ||
    new Date(user.verification_code_expires_at) < new Date()
  ) {
    throw createError(400, 'Verification code has expired. Please request a new code.');
  }

  if (hashToken(String(code).trim()) !== user.verification_code_hash) {
    throw createError(400, 'Invalid verification code.');
  }

  const verifiedUser = await userRepo.update(user.id, {
    isVerified: true,
    verificationCodeHash: null,
    verificationCodeExpiresAt: null,
    lastLogin: new Date(),
  });

  const { accessToken, refreshToken } = await issueSessionTokens(verifiedUser);

  return {
    user: sanitizeUser(verifiedUser),
    accessToken,
    refreshToken,
  };
}

/**
 * Resend signup verification code via Brevo SMTP.
 */
async function resendVerificationCode(email, ipAddress) {
  const normalizedEmail = String(email).trim().toLowerCase();
  const user = await userRepo.findByEmail(normalizedEmail);

  if (!user) {
    throw createError(404, 'Account not found.');
  }

  if (user.is_verified) {
    throw createError(400, 'Email is already verified. Please sign in.');
  }

  const code = generateSixDigitCode();
  const codeHash = hashToken(code);
  const expiresAt = new Date(Date.now() + 2 * 60 * 1000);

  await userRepo.update(user.id, {
    verificationCodeHash: codeHash,
    verificationCodeExpiresAt: expiresAt,
  });

  await emailService.sendVerificationCodeEmail(normalizedEmail, user.name, code);

  return {
    message: 'A new verification code has been sent to your email.',
    expiresInSeconds: 120,
  };
}

/**
 * Login: validate credentials, check verification & lockout, return tokens.
 */
async function login(email, password, ipAddress) {
  const user = await userRepo.findByEmail(email);

  if (!user) {
    throw createError(401, 'Invalid email or password');
  }

  if (user.status === 'DISABLED') {
    throw createError(403, 'Your account has been disabled. Contact an administrator.');
  }

  if (!user.is_verified) {
    const err = createError(403, 'Please verify your email address before signing in.');
    err.code = 'EMAIL_NOT_VERIFIED';
    throw err;
  }

  if (user.locked_until && new Date(user.locked_until) > new Date()) {
    const unlockAt = new Date(user.locked_until).toISOString();
    throw createError(423, `Account is temporarily locked. Try again after ${unlockAt}`);
  }

  const valid = await verifyPassword(user.password_hash, password);

  if (!valid) {
    const { maxAttempts, lockoutMinutes } = await getSecurityLimits();
    const newAttempts = (user.failed_login_attempts || 0) + 1;
    let lockedUntil = null;

    if (newAttempts >= maxAttempts) {
      lockedUntil = new Date(Date.now() + lockoutMinutes * 60 * 1000);
    }

    await userRepo.update(user.id, {
      failedLoginAttempts: newAttempts,
      lockedUntil,
    });

    if (lockedUntil) {
      throw createError(423, `Too many failed attempts. Account locked for ${lockoutMinutes} minutes.`);
    }
    throw createError(401, 'Invalid email or password');
  }

  await userRepo.update(user.id, {
    failedLoginAttempts: 0,
    lockedUntil: null,
    lastLogin: new Date(),
  });

  const { accessToken, refreshToken } = await issueSessionTokens(user);

  return {
    user: sanitizeUser(user),
    accessToken,
    refreshToken,
  };
}

/**
 * Refresh access token using a valid, non-revoked refresh token (with rotation).
 */
async function refresh(rawRefreshToken) {
  if (!rawRefreshToken) {
    throw createError(401, 'Refresh token required');
  }

  const hashed = hashToken(rawRefreshToken);
  const stored = await refreshTokenRepo.findByTokenHash(hashed);

  if (!stored || stored.revoked_at || new Date(stored.expires_at) < new Date()) {
    throw createError(401, 'Invalid or expired refresh token');
  }

  const user = await userRepo.findById(stored.user_id);
  if (!user || user.status === 'DISABLED') {
    throw createError(401, 'Account unavailable');
  }

  await refreshTokenRepo.revokeByTokenHash(hashed);

  const { accessToken, refreshToken } = await issueSessionTokens(user);

  return {
    user: sanitizeUser(user),
    accessToken,
    refreshToken,
  };
}

/**
 * Logout: revoke refresh token and log event.
 */
async function logout(rawRefreshToken) {
  if (rawRefreshToken) {
    await refreshTokenRepo.revokeByTokenHash(hashToken(rawRefreshToken));
  }
}

/**
 * Change password for authenticated user (verifies current password, revokes all sessions).
 */
async function changePassword(userId, currentPassword, newPassword, ipAddress) {
  const user = await userRepo.findById(userId);
  if (!user) {
    throw createError(404, 'User not found');
  }

  const valid = await verifyPassword(user.password_hash, currentPassword);
  if (!valid) {
    throw createError(400, 'Current password is incorrect');
  }

  const newHash = await hashPassword(newPassword);

  await userRepo.update(userId, { passwordHash: newHash });
  await refreshTokenRepo.revokeAllForUser(userId);
}

/**
 * Initiate forgot-password flow.
 */
async function forgotPassword(email, ipAddress) {
  const { settings } = await getSecurityLimits();
  if (settings.allow_password_reset === 'false') {
    throw createError(403, 'Password reset is currently disabled by administrator');
  }

  const user = await userRepo.findByEmail(email);
  if (!user || user.status === 'DISABLED') {
    return {
      message: 'If an account with that email exists, a reset token has been generated.',
    };
  }

  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000);

  await PasswordResetToken.create({
    userId: user.id,
    tokenHash,
    expiresAt,
  });

  const response = {
    message: 'If an account with that email exists, a reset token has been generated.',
  };

  if (process.env.NODE_ENV !== 'production') {
    response.resetToken = rawToken;
  }

  return response;
}

/**
 * Complete password reset using token.
 */
async function resetPassword(rawToken, newPassword, ipAddress) {
  const tokenHash = hashToken(rawToken);
  const record = await PasswordResetToken.findOne({
    tokenHash,
    usedAt: null,
    expiresAt: { $gt: new Date() },
  });

  if (!record) {
    throw createError(400, 'Invalid or expired password reset token');
  }

  const newHash = await hashPassword(newPassword);

  await userRepo.update(record.userId.toString(), {
    passwordHash: newHash,
    failedLoginAttempts: 0,
    lockedUntil: null,
  });

  record.usedAt = new Date();
  await record.save();

  await refreshTokenRepo.revokeAllForUser(record.userId.toString());
}

module.exports = {
  sanitizeUser,
  getPublicConfig,
  register,
  verifyEmail,
  resendVerificationCode,
  login,
  refresh,
  logout,
  changePassword,
  forgotPassword,
  resetPassword,
};
