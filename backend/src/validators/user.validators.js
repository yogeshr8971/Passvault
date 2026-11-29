'use strict';

const { z } = require('zod');

const strongPassword = z
  .string()
  .min(8, 'Password must be at least 8 characters.')
  .regex(/[A-Z]/, 'Must contain at least one uppercase letter.')
  .regex(/[a-z]/, 'Must contain at least one lowercase letter.')
  .regex(/[0-9]/, 'Must contain at least one number.')
  .regex(/[^A-Za-z0-9]/, 'Must contain at least one special character.');

const createUserSchema = z.object({
  name: z.string().trim().min(1, 'Name is required.').max(255),
  email: z.string().trim().email('Invalid email address.'),
  password: strongPassword,
  role: z.enum(['ADMIN', 'USER']).default('USER'),
});

const updateUserSchema = z.object({
  name: z.string().trim().min(1).max(255).optional(),
  email: z.string().trim().email().optional(),
  role: z.enum(['ADMIN', 'USER']).optional(),
});

const statusSchema = z.object({
  status: z.enum(['ACTIVE', 'DISABLED']),
});

const adminResetPasswordSchema = z.object({
  newPassword: strongPassword,
});

const userSearchSchema = z.object({
  q: z.string().optional().default(''),
  status: z.enum(['ACTIVE', 'DISABLED', '']).optional().default(''),
  role: z.enum(['ADMIN', 'USER', '']).optional().default(''),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

const updateSettingsSchema = z.object({
  site_name: z.string().trim().min(1).max(60).optional(),
  max_login_attempts: z.coerce.number().int().min(1).max(20).optional(),
  lockout_duration_minutes: z.coerce.number().int().min(1).max(1440).optional(),
  clipboard_clear_seconds: z.coerce.number().int().min(0).max(300).optional(),
  allow_password_reset: z.enum(['true', 'false']).or(z.boolean()).optional(),
});

module.exports = {
  createUserSchema,
  updateUserSchema,
  statusSchema,
  adminResetPasswordSchema,
  userSearchSchema,
  updateSettingsSchema,
};
