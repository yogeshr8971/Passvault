'use strict';

const mongoose = require('mongoose');
const Platform = require('../models/Platform');

function escapeRegex(str) {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function toPlatformDto(doc) {
  if (!doc) return null;
  const categoryDoc =
    doc.categoryId && typeof doc.categoryId === 'object' && doc.categoryId.name
      ? doc.categoryId
      : null;

  return {
    id: doc._id.toString(),
    user_id: doc.userId.toString(),
    userId: doc.userId.toString(),
    categoryId: categoryDoc
      ? categoryDoc._id.toString()
      : doc.categoryId
      ? doc.categoryId.toString()
      : null,
    category: categoryDoc
      ? {
          id: categoryDoc._id.toString(),
          name: categoryDoc.name,
          color: categoryDoc.color || '#4f46e5',
          icon: categoryDoc.icon || 'folder',
        }
      : null,
    platformName: doc.platformName,
    websiteUrl: doc.websiteUrl || '',
    username: doc.username || '',
    encryptedPassword: doc.encryptedPassword,
    additionalEmails: (doc.additionalEmails || []).map((e) => ({
      id: e._id.toString(),
      label: e.label,
      value: e.value,
    })),
    additionalPasswords: (doc.additionalPasswords || []).map((p) => ({
      id: p._id.toString(),
      label: p.label,
      encryptedValue: p.encryptedValue,
    })),
    customFields: (doc.customFields || []).map((cf) => ({
      id: cf._id.toString(),
      fieldName: cf.fieldName,
      fieldType: cf.fieldType || 'text',
      encryptedValue: cf.encryptedValue,
    })),
    recoveryEmail: doc.recoveryEmail || '',
    phoneNumber: doc.phoneNumber || '',
    notes: doc.notes || '',
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
    deletedAt: doc.deletedAt || null,
  };
}

async function findById(id) {
  if (!mongoose.Types.ObjectId.isValid(String(id))) return null;
  const doc = await Platform.findOne({ _id: id, deletedAt: null })
    .populate({ path: 'categoryId', match: { deletedAt: null }, select: 'name color icon' })
    .lean();
  return toPlatformDto(doc);
}

async function findAllByUserId(userId, { search = '', categoryId = '', sortBy = 'recent', page = 1, limit = 20, extraMatchingIds = [] } = {}) {
  const filter = { userId, deletedAt: null };

  if (categoryId === 'uncategorized') {
    filter.categoryId = null;
  } else if (categoryId && mongoose.Types.ObjectId.isValid(String(categoryId))) {
    filter.categoryId = new mongoose.Types.ObjectId(String(categoryId));
  }

  if (search && search.trim()) {
    const regex = new RegExp(escapeRegex(search.trim()), 'i');
    const orClauses = [
      { platformName: regex },
      { username: regex },
      { websiteUrl: regex },
      { recoveryEmail: regex },
      { 'additionalEmails.value': regex },
    ];
    if (extraMatchingIds.length > 0) {
      orClauses.push({ _id: { $in: extraMatchingIds.map((id) => new mongoose.Types.ObjectId(String(id))) } });
    }
    filter.$or = orClauses;
  }

  const sort = sortBy === 'alpha' ? { platformName: 1, updatedAt: -1 } : { updatedAt: -1 };
  const safeLimit = Math.min(Math.max(parseInt(limit, 10) || 20, 1), 100);
  const safePage = Math.max(parseInt(page, 10) || 1, 1);
  const skip = (safePage - 1) * safeLimit;

  const [docs, total] = await Promise.all([
    Platform.find(filter)
      .populate({ path: 'categoryId', match: { deletedAt: null }, select: 'name color icon' })
      .sort(sort)
      .skip(skip)
      .limit(safeLimit)
      .lean(),
    Platform.countDocuments(filter),
  ]);

  return {
    platforms: docs.map(toPlatformDto),
    total,
    page: safePage,
    limit: safeLimit,
    totalPages: Math.ceil(total / safeLimit) || 1,
  };
}

async function findDeletedByUserId(userId, { page = 1, limit = 20 } = {}) {
  const filter = { userId, deletedAt: { $ne: null } };
  const safeLimit = Math.min(Math.max(parseInt(limit, 10) || 20, 1), 100);
  const safePage = Math.max(parseInt(page, 10) || 1, 1);
  const skip = (safePage - 1) * safeLimit;

  const [docs, total] = await Promise.all([
    Platform.find(filter)
      .populate({ path: 'categoryId', match: { deletedAt: null }, select: 'name color icon' })
      .sort({ deletedAt: -1 })
      .skip(skip)
      .limit(safeLimit)
      .lean(),
    Platform.countDocuments(filter),
  ]);

  return {
    platforms: docs.map(toPlatformDto),
    total,
    page: safePage,
    limit: safeLimit,
    totalPages: Math.ceil(total / safeLimit) || 1,
  };
}

async function create({
  userId,
  categoryId = null,
  platformName,
  websiteUrl = '',
  username = '',
  encryptedPassword,
  additionalEmails = [],
  additionalPasswords = [],
  customFields = [],
  recoveryEmail = '',
  phoneNumber = '',
  notes = '',
}) {
  const doc = await Platform.create({
    userId,
    categoryId: categoryId || null,
    platformName,
    websiteUrl,
    username,
    encryptedPassword,
    additionalEmails,
    additionalPasswords,
    customFields,
    recoveryEmail,
    phoneNumber,
    notes,
  });

  return findById(doc._id.toString());
}

async function update(id, fields) {
  const updateSet = {};
  const allowed = [
    'categoryId',
    'platformName',
    'websiteUrl',
    'username',
    'encryptedPassword',
    'additionalEmails',
    'additionalPasswords',
    'customFields',
    'recoveryEmail',
    'phoneNumber',
    'notes',
  ];

  for (const key of allowed) {
    if (fields[key] !== undefined) {
      updateSet[key] = fields[key];
    }
  }

  const doc = await Platform.findOneAndUpdate(
    { _id: id, deletedAt: null },
    { $set: updateSet },
    { returnDocument: 'after' }
  )
    .populate({ path: 'categoryId', match: { deletedAt: null }, select: 'name color icon' })
    .lean();

  return toPlatformDto(doc);
}

async function softDelete(id) {
  const doc = await Platform.findOneAndUpdate(
    { _id: id, deletedAt: null },
    { $set: { deletedAt: new Date() } },
    { returnDocument: 'after' }
  ).lean();
  return Boolean(doc);
}

async function restore(id) {
  const doc = await Platform.findOneAndUpdate(
    { _id: id, deletedAt: { $ne: null } },
    { $set: { deletedAt: null } },
    { returnDocument: 'after' }
  )
    .populate({ path: 'categoryId', match: { deletedAt: null }, select: 'name color icon' })
    .lean();
  return toPlatformDto(doc);
}

async function uncategorizeByCategoryId(userId, categoryId) {
  await Platform.updateMany(
    { userId, categoryId },
    { $set: { categoryId: null } }
  );
}

async function countByUserId(userId) {
  return Platform.countDocuments({ userId, deletedAt: null });
}

async function countRecentByUserId(userId, days = 7) {
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  return Platform.countDocuments({ userId, deletedAt: null, createdAt: { $gte: since } });
}

async function countRecentlyUpdatedByUserId(userId, days = 7) {
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  return Platform.countDocuments({ userId, deletedAt: null, updatedAt: { $gte: since } });
}

async function countAllActive() {
  return Platform.countDocuments({ deletedAt: null });
}

async function findRecentByUserId(userId, limit = 5) {
  const docs = await Platform.find({ userId, deletedAt: null })
    .populate({ path: 'categoryId', match: { deletedAt: null }, select: 'name color icon' })
    .sort({ updatedAt: -1 })
    .limit(limit)
    .lean();
  return docs.map(toPlatformDto);
}

module.exports = {
  findById,
  findAllByUserId,
  findDeletedByUserId,
  create,
  update,
  softDelete,
  restore,
  uncategorizeByCategoryId,
  countByUserId,
  countRecentByUserId,
  countRecentlyUpdatedByUserId,
  countAllActive,
  findRecentByUserId,
};
