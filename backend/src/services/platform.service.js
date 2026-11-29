'use strict';

const Bucket = require('../models/Bucket');
const Platform = require('../models/Platform');
const platformRepo = require('../repositories/platform.repository');
const categoryRepo = require('../repositories/category.repository');
const bucketRepo = require('../repositories/bucket.repository');
const customFieldRepo = require('../repositories/customField.repository');
const { encryptValue, decryptValue } = require('./encryption.service');
const { createError } = require('../middleware/errorHandler');

function verifyOwnership(platform, userId) {
  if (!platform) throw createError(404, 'Platform not found');
  if (String(platform.userId) !== String(userId)) {
    throw createError(403, 'You are not authorized to access this platform');
  }
  return platform;
}

async function validateCategory(categoryId, userId) {
  if (!categoryId) return null;
  const cat = await categoryRepo.findById(categoryId);
  if (!cat) throw createError(404, 'Category not found');
  if (cat.userId !== String(userId)) {
    throw createError(403, 'Category does not belong to this user');
  }
  return categoryId;
}

function decryptBucket(bucket) {
  return {
    id: bucket.id,
    platformId: bucket.platformId,
    bucketName: bucket.bucketName,
    emailOrUsername: bucket.emailOrUsername || '',
    password: bucket.encryptedPassword ? (decryptValue(bucket.encryptedPassword) || '') : '',
    createdAt: bucket.createdAt,
    updatedAt: bucket.updatedAt,
  };
}

function decryptCustomField(field) {
  return {
    id: field.id,
    platformId: field.platformId,
    fieldLabel: field.fieldLabel,
    fieldType: field.fieldType || 'text',
    value: field.encryptedValue ? (decryptValue(field.encryptedValue) || '') : '',
    createdAt: field.createdAt,
    updatedAt: field.updatedAt,
  };
}

function formatPlatformSummary(platform, bucketCount = 0, customFieldCount = 0) {
  return {
    id: platform.id,
    userId: platform.userId,
    categoryId: platform.categoryId,
    category: platform.category,
    platformName: platform.platformName,
    websiteUrl: platform.websiteUrl || '',
    bucketCount,
    customFieldCount,
    createdAt: platform.createdAt,
    updatedAt: platform.updatedAt,
    deletedAt: platform.deletedAt || null,
  };
}

/**
 * Lazily migrate legacy embedded fields on older Platform docs into Bucket & CustomField collections.
 */
async function ensureBucketsAndFields(rawPlatform) {
  let [buckets, customFields] = await Promise.all([
    bucketRepo.findAllByPlatformId(rawPlatform.id),
    customFieldRepo.findAllByPlatformId(rawPlatform.id),
  ]);

  if (buckets.length === 0) {
    // Migrate legacy primary credential if present, otherwise ensure Bucket 1 exists
    const defaultBucket = await bucketRepo.create({
      userId: rawPlatform.userId,
      platformId: rawPlatform.id,
      bucketName: 'Bucket 1',
      emailOrUsername: rawPlatform.username || '',
      encryptedPassword: rawPlatform.encryptedPassword || null,
    });
    buckets = [defaultBucket];

    // Migrate legacy additional emails/passwords if present
    const extraEmails = rawPlatform.additionalEmails || [];
    const extraPasswords = rawPlatform.additionalPasswords || [];
    const extraCount = Math.max(extraEmails.length, extraPasswords.length);
    for (let i = 0; i < extraCount; i += 1) {
      const emailObj = extraEmails[i];
      const passObj = extraPasswords[i];
      const b = await bucketRepo.create({
        userId: rawPlatform.userId,
        platformId: rawPlatform.id,
        bucketName: (passObj && passObj.label) || (emailObj && emailObj.label) || `Bucket ${i + 2}`,
        emailOrUsername: (emailObj && emailObj.value) || '',
        encryptedPassword: (passObj && passObj.encryptedValue) || null,
      });
      buckets.push(b);
    }
  }

  if (customFields.length === 0) {
    const legacyFields = [];
    if (rawPlatform.recoveryEmail) {
      legacyFields.push({
        userId: rawPlatform.userId,
        platformId: rawPlatform.id,
        fieldLabel: 'Recovery Email',
        fieldType: 'email',
        encryptedValue: encryptValue(rawPlatform.recoveryEmail),
      });
    }
    if (rawPlatform.phoneNumber) {
      legacyFields.push({
        userId: rawPlatform.userId,
        platformId: rawPlatform.id,
        fieldLabel: 'Phone Number',
        fieldType: 'phone',
        encryptedValue: encryptValue(rawPlatform.phoneNumber),
      });
    }
    if (rawPlatform.notes) {
      legacyFields.push({
        userId: rawPlatform.userId,
        platformId: rawPlatform.id,
        fieldLabel: 'Notes',
        fieldType: 'notes',
        encryptedValue: encryptValue(rawPlatform.notes),
      });
    }
    for (const f of rawPlatform.customFields || []) {
      legacyFields.push({
        userId: rawPlatform.userId,
        platformId: rawPlatform.id,
        fieldLabel: f.fieldName || f.fieldLabel || 'Custom Field',
        fieldType: f.fieldType || 'text',
        encryptedValue: f.encryptedValue || null,
      });
    }
    if (legacyFields.length > 0) {
      customFields = await customFieldRepo.createMany(legacyFields);
    }
  }

  return { buckets, customFields };
}

async function attachCounts(platforms) {
  const ids = platforms.map((p) => p.id);
  const [bucketCounts, fieldCounts] = await Promise.all([
    bucketRepo.countByPlatformIds(ids),
    customFieldRepo.countByPlatformIds(ids),
  ]);
  return platforms.map((p) =>
    formatPlatformSummary(p, bucketCounts.get(p.id) || 0, fieldCounts.get(p.id) || 0)
  );
}

async function getPlatformStats(userId) {
  const [totalPlatforms, totalBuckets, recentlyAdded, recentlyUpdated, totalCategories, recentRaw] =
    await Promise.all([
      platformRepo.countByUserId(userId),
      bucketRepo.countByUserId(userId),
      platformRepo.countRecentByUserId(userId, 7),
      platformRepo.countRecentlyUpdatedByUserId(userId, 7),
      categoryRepo.countByUserId(userId),
      platformRepo.findRecentByUserId(userId, 6),
    ]);

  const recentPlatforms = await attachCounts(recentRaw);

  return {
    totalCategories,
    totalPlatforms,
    totalBuckets,
    recentlyAdded,
    recentlyUpdated,
    recentPlatforms,
  };
}

async function getUserPlatforms(userId, query = {}) {
  const { q = '', categoryId = '', sortBy = 'recent', page = 1, limit = 50 } = query;

  let extraMatchingIds = [];
  if (q && q.trim()) {
    const escaped = String(q.trim()).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, 'i');
    const matchingBuckets = await Bucket.find({
      userId,
      deletedAt: null,
      $or: [{ emailOrUsername: regex }, { bucketName: regex }],
    })
      .select('platformId')
      .lean();
    extraMatchingIds = [...new Set(matchingBuckets.map((b) => b.platformId.toString()))];
  }

  const result = await platformRepo.findAllByUserId(userId, {
    search: q,
    categoryId,
    sortBy,
    page: parseInt(page, 10) || 1,
    limit: parseInt(limit, 10) || 50,
    extraMatchingIds,
  });

  const platforms = await attachCounts(result.platforms);
  return { ...result, platforms };
}

async function getDeletedPlatforms(userId, query = {}) {
  const { page = 1, limit = 20 } = query;
  const result = await platformRepo.findDeletedByUserId(userId, {
    page: parseInt(page, 10) || 1,
    limit: parseInt(limit, 10) || 20,
  });
  const platforms = await attachCounts(result.platforms);
  return { ...result, platforms };
}

async function getPlatformById(userId, platformId) {
  const raw = await platformRepo.findById(platformId);
  verifyOwnership(raw, userId);

  const { buckets, customFields } = await ensureBucketsAndFields(raw);

  return {
    ...formatPlatformSummary(raw, buckets.length, customFields.length),
    buckets: buckets.map(decryptBucket),
    customFields: customFields.map(decryptCustomField),
  };
}

async function createPlatform(userId, data) {
  const {
    platformName,
    websiteUrl = '',
    categoryId,
    bucketName = 'Bucket 1',
    emailOrUsername,
    username = '',
    password = '',
    customFields = [],
    recoveryEmail = '',
    phoneNumber = '',
    notes = '',
  } = data;

  const validCategoryId = await validateCategory(categoryId, userId);

  const platform = await platformRepo.create({
    userId,
    categoryId: validCategoryId,
    platformName,
    websiteUrl,
    encryptedPassword: null,
  });

  // Always create Bucket 1 automatically when a platform is created
  const defaultBucket = await bucketRepo.create({
    userId,
    platformId: platform.id,
    bucketName: bucketName || 'Bucket 1',
    emailOrUsername: emailOrUsername !== undefined ? emailOrUsername : username,
    encryptedPassword: encryptValue(password || ''),
  });

  const fieldsToInsert = [];
  if (recoveryEmail) {
    fieldsToInsert.push({
      userId,
      platformId: platform.id,
      fieldLabel: 'Recovery Email',
      fieldType: 'email',
      encryptedValue: encryptValue(recoveryEmail),
    });
  }
  if (phoneNumber) {
    fieldsToInsert.push({
      userId,
      platformId: platform.id,
      fieldLabel: 'Phone Number',
      fieldType: 'phone',
      encryptedValue: encryptValue(phoneNumber),
    });
  }
  if (notes) {
    fieldsToInsert.push({
      userId,
      platformId: platform.id,
      fieldLabel: 'Notes',
      fieldType: 'notes',
      encryptedValue: encryptValue(notes),
    });
  }
  for (const f of customFields || []) {
    const label = String(f.fieldLabel || f.fieldName || '').trim();
    if (!label) continue;
    fieldsToInsert.push({
      userId,
      platformId: platform.id,
      fieldLabel: label,
      fieldType: f.fieldType || 'text',
      encryptedValue: encryptValue(f.value || ''),
    });
  }

  const createdFields = fieldsToInsert.length > 0
    ? await customFieldRepo.createMany(fieldsToInsert)
    : [];

  return {
    ...formatPlatformSummary(platform, 1, createdFields.length),
    buckets: [decryptBucket(defaultBucket)],
    customFields: createdFields.map(decryptCustomField),
  };
}

async function updatePlatform(userId, platformId, data) {
  const existing = await platformRepo.findById(platformId);
  verifyOwnership(existing, userId);

  const updateFields = {};
  if (data.platformName !== undefined) updateFields.platformName = data.platformName;
  if (data.websiteUrl !== undefined) updateFields.websiteUrl = data.websiteUrl;
  if (data.categoryId !== undefined) {
    updateFields.categoryId = await validateCategory(data.categoryId, userId);
  }

  const updated = await platformRepo.update(platformId, updateFields);
  const { buckets, customFields } = await ensureBucketsAndFields(updated);

  return {
    ...formatPlatformSummary(updated, buckets.length, customFields.length),
    buckets: buckets.map(decryptBucket),
    customFields: customFields.map(decryptCustomField),
  };
}

async function deletePlatform(userId, platformId) {
  const existing = await platformRepo.findById(platformId);
  verifyOwnership(existing, userId);
  await platformRepo.softDelete(platformId);
}

async function restorePlatform(userId, platformId) {
  const raw = await Platform.findOne({ _id: platformId, deletedAt: { $ne: null } })
    .populate({ path: 'categoryId', match: { deletedAt: null }, select: 'name color icon' })
    .lean();
  if (!raw) throw createError(404, 'Deleted platform not found');
  if (String(raw.userId) !== String(userId)) {
    throw createError(403, 'Not authorized to restore this platform');
  }

  const restored = await platformRepo.restore(platformId);
  return getPlatformById(userId, restored.id);
}

// ── Bucket CRUD ──────────────────────────────────────────────────────────────

async function addBucket(userId, platformId, data) {
  const platform = await platformRepo.findById(platformId);
  verifyOwnership(platform, userId);

  const existingCount = await bucketRepo.countByPlatformId(platformId);
  const bucketName = (data.bucketName && data.bucketName.trim()) || `Bucket ${existingCount + 1}`;

  const bucket = await bucketRepo.create({
    userId,
    platformId,
    bucketName,
    emailOrUsername: data.emailOrUsername || '',
    encryptedPassword: encryptValue(data.password || ''),
  });

  await platformRepo.update(platformId, { platformName: platform.platformName });
  return decryptBucket(bucket);
}

async function updateBucket(userId, platformId, bucketId, data) {
  const platform = await platformRepo.findById(platformId);
  verifyOwnership(platform, userId);

  const bucket = await bucketRepo.findById(bucketId);
  if (!bucket || bucket.platformId !== String(platformId) || bucket.userId !== String(userId)) {
    throw createError(404, 'Bucket not found');
  }

  const updateFields = {};
  if (data.bucketName !== undefined) updateFields.bucketName = data.bucketName;
  if (data.emailOrUsername !== undefined) updateFields.emailOrUsername = data.emailOrUsername;
  if (data.password !== undefined) {
    updateFields.encryptedPassword = encryptValue(data.password || '');
  }

  const updated = await bucketRepo.update(bucketId, updateFields);
  await platformRepo.update(platformId, { platformName: platform.platformName });
  return decryptBucket(updated);
}

async function deleteBucket(userId, platformId, bucketId) {
  const platform = await platformRepo.findById(platformId);
  verifyOwnership(platform, userId);

  const bucket = await bucketRepo.findById(bucketId);
  if (!bucket || bucket.platformId !== String(platformId) || bucket.userId !== String(userId)) {
    throw createError(404, 'Bucket not found');
  }

  await bucketRepo.softDelete(bucketId);
  await platformRepo.update(platformId, { platformName: platform.platformName });
}

// ── Platform-Level Custom Field CRUD ─────────────────────────────────────────

async function addCustomField(userId, platformId, data) {
  const platform = await platformRepo.findById(platformId);
  verifyOwnership(platform, userId);

  const field = await customFieldRepo.create({
    userId,
    platformId,
    fieldLabel: data.fieldLabel,
    fieldType: data.fieldType || 'text',
    encryptedValue: encryptValue(data.value || ''),
  });

  await platformRepo.update(platformId, { platformName: platform.platformName });
  return decryptCustomField(field);
}

async function updateCustomField(userId, platformId, fieldId, data) {
  const platform = await platformRepo.findById(platformId);
  verifyOwnership(platform, userId);

  const field = await customFieldRepo.findById(fieldId);
  if (!field || field.platformId !== String(platformId) || field.userId !== String(userId)) {
    throw createError(404, 'Custom field not found');
  }

  const updateFields = {};
  if (data.fieldLabel !== undefined) updateFields.fieldLabel = data.fieldLabel;
  if (data.fieldType !== undefined) updateFields.fieldType = data.fieldType;
  if (data.value !== undefined) {
    updateFields.encryptedValue = encryptValue(data.value || '');
  }

  const updated = await customFieldRepo.update(fieldId, updateFields);
  await platformRepo.update(platformId, { platformName: platform.platformName });
  return decryptCustomField(updated);
}

async function deleteCustomField(userId, platformId, fieldId) {
  const platform = await platformRepo.findById(platformId);
  verifyOwnership(platform, userId);

  const field = await customFieldRepo.findById(fieldId);
  if (!field || field.platformId !== String(platformId) || field.userId !== String(userId)) {
    throw createError(404, 'Custom field not found');
  }

  await customFieldRepo.softDelete(fieldId);
  await platformRepo.update(platformId, { platformName: platform.platformName });
}

module.exports = {
  getPlatformStats,
  getUserPlatforms,
  getDeletedPlatforms,
  getPlatformById,
  createPlatform,
  updatePlatform,
  deletePlatform,
  restorePlatform,
  addBucket,
  updateBucket,
  deleteBucket,
  addCustomField,
  updateCustomField,
  deleteCustomField,
};
