'use strict';

const express = require('express');
const router = express.Router();

const adminController = require('../controllers/admin.controller');
const { authenticate, requireAdmin } = require('../middleware/auth');
const { validate, validateQuery, validateObjectIdParam } = require('../middleware/validate');
const { z } = require('zod');

const createUserSchema = z.object({
  name: z.string().trim().min(2).max(255),
  email: z.string().trim().email(),
  password: z.string().min(8).max(255),
  role: z.enum(['USER', 'ADMIN']).optional().default('USER'),
});
const updateUserSchema = createUserSchema.partial();
const statusSchema = z.object({ status: z.enum(['ACTIVE', 'DISABLED']) });
const resetPasswordSchema = z.object({
  newPassword: z.string().min(8, 'Password must be at least 8 characters'),
});
const userSearchSchema = z.object({
  q: z.string().optional().default(''),
  status: z.string().optional().default(''),
  role: z.string().optional().default(''),
  sortBy: z.enum(['recent', 'oldest', 'name', 'platforms', 'categories']).optional().default('recent'),
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(100).optional().default(12),
});

const categorySchema = z.object({
  name: z.string().trim().min(1).max(80),
  color: z.string().trim().max(30).optional().default('#4f46e5'),
  icon: z.string().trim().max(50).optional().default('folder'),
});

const platformSchema = z.object({
  platformName: z.string().trim().min(1).max(255),
  websiteUrl: z.string().trim().max(2048).optional().default(''),
  categoryId: z.string().nullable().optional(),
  bucketName: z.string().trim().max(100).optional().default('Bucket 1'),
  emailOrUsername: z.string().trim().max(255).optional().default(''),
  password: z.string().max(2048).optional().default(''),
  customFields: z.array(
    z.object({
      fieldLabel: z.string().trim().max(100).optional(),
      fieldType: z.enum(['text', 'email', 'username', 'password', 'phone', 'pin', 'url', 'notes']).optional().default('text'),
      value: z.string().max(5000).optional().default(''),
    })
  ).optional().default([]),
});

const bucketSchema = z.object({
  bucketName: z.string().trim().max(100).optional(),
  emailOrUsername: z.string().trim().max(255).optional().default(''),
  password: z.string().max(2048).optional().default(''),
});

const customFieldSchema = z.object({
  fieldLabel: z.string().trim().min(1).max(100),
  fieldType: z.enum(['text', 'email', 'username', 'password', 'phone', 'pin', 'url', 'notes']).optional().default('text'),
  value: z.string().max(5000).optional().default(''),
});

router.use(authenticate, requireAdmin);

router.get('/stats', adminController.getStats);
router.get('/settings', adminController.getSettings);
router.put('/settings', adminController.updateSettings);
router.get('/users', validateQuery(userSearchSchema), adminController.listUsers);
router.post('/users', validate(createUserSchema), adminController.createUser);
router.get('/users/:id', validateObjectIdParam('id'), adminController.getUser);
router.put('/users/:id', validateObjectIdParam('id'), validate(updateUserSchema), adminController.updateUser);
router.patch('/users/:id/status', validateObjectIdParam('id'), validate(statusSchema), adminController.setUserStatus);
router.post('/users/:id/reset-password', validateObjectIdParam('id'), validate(resetPasswordSchema), adminController.resetUserPassword);
router.delete('/users/:id', validateObjectIdParam('id'), adminController.deleteUser);

// Admin inspection & CRUD of selected user's complete hierarchy
router.get('/users/:id/categories', validateObjectIdParam('id'), adminController.listUserCategories);
router.get(
  '/users/:id/categories/:categoryId',
  validateObjectIdParam('id'),
  validateObjectIdParam('categoryId'),
  adminController.getUserCategory
);
router.post('/users/:id/categories', validateObjectIdParam('id'), validate(categorySchema), adminController.createUserCategory);
router.put(
  '/users/:id/categories/:categoryId',
  validateObjectIdParam('id'),
  validateObjectIdParam('categoryId'),
  validate(categorySchema.partial()),
  adminController.updateUserCategory
);
router.delete(
  '/users/:id/categories/:categoryId',
  validateObjectIdParam('id'),
  validateObjectIdParam('categoryId'),
  adminController.deleteUserCategory
);

router.get('/users/:id/platforms', validateObjectIdParam('id'), adminController.listUserPlatforms);
router.get(
  '/users/:id/platforms/:platformId',
  validateObjectIdParam('id'),
  validateObjectIdParam('platformId'),
  adminController.getUserPlatform
);
router.post('/users/:id/platforms', validateObjectIdParam('id'), validate(platformSchema), adminController.createUserPlatform);
router.put(
  '/users/:id/platforms/:platformId',
  validateObjectIdParam('id'),
  validateObjectIdParam('platformId'),
  validate(platformSchema.partial()),
  adminController.updateUserPlatform
);
router.delete(
  '/users/:id/platforms/:platformId',
  validateObjectIdParam('id'),
  validateObjectIdParam('platformId'),
  adminController.deleteUserPlatform
);

router.post(
  '/users/:id/platforms/:platformId/buckets',
  validateObjectIdParam('id'),
  validateObjectIdParam('platformId'),
  validate(bucketSchema),
  adminController.addUserBucket
);
router.put(
  '/users/:id/platforms/:platformId/buckets/:bucketId',
  validateObjectIdParam('id'),
  validateObjectIdParam('platformId'),
  validateObjectIdParam('bucketId'),
  validate(bucketSchema.partial()),
  adminController.updateUserBucket
);
router.delete(
  '/users/:id/platforms/:platformId/buckets/:bucketId',
  validateObjectIdParam('id'),
  validateObjectIdParam('platformId'),
  validateObjectIdParam('bucketId'),
  adminController.deleteUserBucket
);

router.post(
  '/users/:id/platforms/:platformId/custom-fields',
  validateObjectIdParam('id'),
  validateObjectIdParam('platformId'),
  validate(customFieldSchema),
  adminController.addUserCustomField
);
router.put(
  '/users/:id/platforms/:platformId/custom-fields/:fieldId',
  validateObjectIdParam('id'),
  validateObjectIdParam('platformId'),
  validateObjectIdParam('fieldId'),
  validate(customFieldSchema.partial()),
  adminController.updateUserCustomField
);
router.delete(
  '/users/:id/platforms/:platformId/custom-fields/:fieldId',
  validateObjectIdParam('id'),
  validateObjectIdParam('platformId'),
  validateObjectIdParam('fieldId'),
  adminController.deleteUserCustomField
);

module.exports = router;
