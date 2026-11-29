'use strict';

const express = require('express');
const router = express.Router();

const platformController = require('../controllers/platform.controller');
const { authenticate } = require('../middleware/auth');
const { validate, validateQuery, validateObjectIdParam } = require('../middleware/validate');
const { z } = require('zod');

const customFieldInputSchema = z.object({
  fieldLabel: z.string().trim().min(1, 'Field label is required').max(100),
  fieldType: z.enum(['text', 'email', 'username', 'password', 'phone', 'pin', 'url', 'notes']).optional().default('text'),
  value: z.string().max(5000).optional().default(''),
});

const platformSchema = z.object({
  platformName: z.string().trim().min(1, 'Platform name is required').max(255),
  websiteUrl: z.string().trim().max(2048).optional().default(''),
  categoryId: z.string().nullable().optional(),
  bucketName: z.string().trim().max(100).optional().default('Bucket 1'),
  emailOrUsername: z.string().trim().max(255).optional(),
  username: z.string().trim().max(255).optional().default(''),
  password: z.string().max(2048).optional().default(''),
  recoveryEmail: z.string().trim().max(255).optional().default(''),
  phoneNumber: z.string().trim().max(50).optional().default(''),
  notes: z.string().max(5000).optional().default(''),
  customFields: z.array(
    z.object({
      fieldLabel: z.string().trim().max(100).optional(),
      fieldName: z.string().trim().max(100).optional(),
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

const searchSchema = z.object({
  q: z.string().optional().default(''),
  categoryId: z.string().optional().default(''),
  sortBy: z.enum(['recent', 'alpha']).optional().default('recent'),
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(100).optional().default(50),
});

router.use(authenticate);

router.get('/stats', platformController.getStats);
router.get('/trash', validateQuery(searchSchema), platformController.listTrash);
router.get('/', validateQuery(searchSchema), platformController.listPlatforms);
router.post('/', validate(platformSchema), platformController.createPlatform);
router.get('/:id', validateObjectIdParam('id'), platformController.getPlatform);
router.put('/:id', validateObjectIdParam('id'), validate(platformSchema.partial()), platformController.updatePlatform);
router.delete('/:id', validateObjectIdParam('id'), platformController.deletePlatform);
router.post('/:id/restore', validateObjectIdParam('id'), platformController.restorePlatform);

// Bucket routes
router.post('/:id/buckets', validateObjectIdParam('id'), validate(bucketSchema), platformController.addBucket);
router.put(
  '/:id/buckets/:bucketId',
  validateObjectIdParam('id'),
  validateObjectIdParam('bucketId'),
  validate(bucketSchema.partial()),
  platformController.updateBucket
);
router.delete(
  '/:id/buckets/:bucketId',
  validateObjectIdParam('id'),
  validateObjectIdParam('bucketId'),
  platformController.deleteBucket
);

// Platform-level custom field routes
router.post('/:id/custom-fields', validateObjectIdParam('id'), validate(customFieldInputSchema), platformController.addCustomField);
router.put(
  '/:id/custom-fields/:fieldId',
  validateObjectIdParam('id'),
  validateObjectIdParam('fieldId'),
  validate(customFieldInputSchema.partial()),
  platformController.updateCustomField
);
router.delete(
  '/:id/custom-fields/:fieldId',
  validateObjectIdParam('id'),
  validateObjectIdParam('fieldId'),
  platformController.deleteCustomField
);

module.exports = router;
