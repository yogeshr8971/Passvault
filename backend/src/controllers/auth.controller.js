'use strict';

const authService = require('../services/auth.service');
const userRepo = require('../repositories/user.repository');

function getIp(req) {
  return req.ip || req.headers['x-forwarded-for'] || 'unknown';
}

function setRefreshCookie(res, token) {
  res.cookie('refreshToken', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/api/auth',
  });
}

async function getPublicConfig(req, res, next) {
  try {
    const config = await authService.getPublicConfig();
    res.json({ success: true, data: config });
  } catch (err) {
    next(err);
  }
}

async function register(req, res, next) {
  try {
    const result = await authService.register(req.body, getIp(req));
    res.status(201).json({ success: true, data: result, message: result.message });
  } catch (err) {
    next(err);
  }
}

async function verifyEmail(req, res, next) {
  try {
    const result = await authService.verifyEmail(req.body, getIp(req));
    setRefreshCookie(res, result.refreshToken);
    res.json({
      success: true,
      data: { accessToken: result.accessToken, user: result.user },
      message: 'Email verified successfully.',
    });
  } catch (err) {
    next(err);
  }
}

async function resendVerification(req, res, next) {
  try {
    const result = await authService.resendVerificationCode(req.body.email, getIp(req));
    res.json({ success: true, data: result, message: result.message });
  } catch (err) {
    next(err);
  }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const result = await authService.login(email, password, getIp(req));
    setRefreshCookie(res, result.refreshToken);
    res.json({ success: true, data: { accessToken: result.accessToken, user: result.user } });
  } catch (err) {
    next(err);
  }
}

async function logout(req, res, next) {
  try {
    const refreshToken = req.cookies?.refreshToken || req.body?.refreshToken;
    await authService.logout(refreshToken, req.user?.id, getIp(req));
    res.clearCookie('refreshToken', { path: '/api/auth' });
    res.json({ success: true, message: 'Logged out successfully' });
  } catch (err) {
    next(err);
  }
}

async function refreshToken(req, res, next) {
  try {
    const rawToken = req.cookies?.refreshToken || req.body?.refreshToken;
    const result = await authService.refresh(rawToken);
    setRefreshCookie(res, result.refreshToken);
    res.json({ success: true, data: { accessToken: result.accessToken, user: result.user } });
  } catch (err) {
    res.clearCookie('refreshToken', { path: '/api/auth' });
    next(err);
  }
}

async function getProfile(req, res, next) {
  try {
    const user = await userRepo.findById(req.user.id);
    res.json({ success: true, data: authService.sanitizeUser(user) });
  } catch (err) {
    next(err);
  }
}

async function changePassword(req, res, next) {
  try {
    const { currentPassword, newPassword } = req.body;
    await authService.changePassword(req.user.id, currentPassword, newPassword, getIp(req));
    res.clearCookie('refreshToken', { path: '/api/auth' });
    res.json({ success: true, message: 'Password changed successfully. Please log in again.' });
  } catch (err) {
    next(err);
  }
}

async function forgotPassword(req, res, next) {
  try {
    const { email } = req.body;
    const result = await authService.forgotPassword(email, getIp(req));
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}

async function resetPassword(req, res, next) {
  try {
    const { token, newPassword } = req.body;
    await authService.resetPassword(token, newPassword, getIp(req));
    res.json({ success: true, message: 'Password reset successfully. Please log in.' });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getPublicConfig,
  register,
  verifyEmail,
  resendVerification,
  login,
  logout,
  refreshToken,
  getProfile,
  changePassword,
  forgotPassword,
  resetPassword,
};
