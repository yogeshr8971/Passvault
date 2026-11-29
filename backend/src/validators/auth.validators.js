'use strict';

const { z } = require('zod');

const strongPassword = z
  .string()
  .min(8, 'Password must be at least 8 characters.')
  .regex(/[A-Z]/, 'Must contain at least one uppercase letter.')
  .regex(/[a-z]/, 'Must contain at least one lowercase letter.')
  .regex(/[0-9]/, 'Must contain at least one number.')
  .regex(/[^A-Za-z0-9]/, 'Must contain at least one special character.');

const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters.').max(255),
  email: z.string().trim().email('Invalid email address.'),
  password: strongPassword,
});

const verifyEmailSchema = z.object({
  email: z.string().trim().email('Invalid email address.'),
  code: z
    .string()
    .trim()
    .regex(/^\d{6}$/, 'Verification code must be a 6-digit number.'),
});

const resendCodeSchema = z.object({
  email: z.string().trim().email('Invalid email address.'),
});

const loginSchema = z.object({
  email: z.string().trim().email('Invalid email address.'),
  password: z.string().min(1, 'Password is required.'),
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required.'),
  newPassword: strongPassword,
});

const forgotPasswordSchema = z.object({
  email: z.string().trim().email('Invalid email address.'),
});

const resetPasswordSchema = z.object({
  token: z.string().min(1, 'Reset token is required.'),
  newPassword: strongPassword,
});

module.exports = {
  registerSchema,
  verifyEmailSchema,
  resendCodeSchema,
  loginSchema,
  changePasswordSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
};
