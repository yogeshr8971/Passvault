'use strict';

const express = require('express');
const router = express.Router();

const authController = require('../controllers/auth.controller');
const { authenticate } = require('../middleware/auth');
const { loginRateLimiter } = require('../middleware/rateLimiter');
const { validate } = require('../middleware/validate');
const {
  registerSchema,
  verifyEmailSchema,
  resendCodeSchema,
  loginSchema,
  changePasswordSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} = require('../validators/auth.validators');

// Public config for UI timers/branding
router.get('/config', authController.getPublicConfig);

// Public authentication & signup verification endpoints
router.post('/register', loginRateLimiter, validate(registerSchema), authController.register);
router.post('/verify-email', loginRateLimiter, validate(verifyEmailSchema), authController.verifyEmail);
router.post('/resend-verification', loginRateLimiter, validate(resendCodeSchema), authController.resendVerification);
router.post('/login', loginRateLimiter, validate(loginSchema), authController.login);
router.post('/refresh', authController.refreshToken);
router.post('/forgot-password', loginRateLimiter, validate(forgotPasswordSchema), authController.forgotPassword);
router.post('/reset-password', loginRateLimiter, validate(resetPasswordSchema), authController.resetPassword);

// Protected authentication endpoints
router.post('/logout', authenticate, authController.logout);
router.get('/me', authenticate, authController.getProfile);
router.post('/change-password', authenticate, validate(changePasswordSchema), authController.changePassword);

module.exports = router;
