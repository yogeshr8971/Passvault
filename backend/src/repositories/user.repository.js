'use strict';

const mongoose = require('mongoose');
const User = require('../models/User');
const Category = require('../models/Category');
const Platform = require('../models/Platform');
const Bucket = require('../models/Bucket');

function escapeRegex(str) {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function toUserDto(doc) {
  if (!doc) return null;
  return {
    id: doc._id.toString(),
    name: doc.name,
    email: doc.email,
    password_hash: doc.passwordHash,
    role: doc.role,
    status: doc.status,
    is_verified: Boolean(doc.isVerified),
    verification_code_hash: doc.verificationCodeHash || null,
    verification_code_expires_at: doc.verificationCodeExpiresAt || null,
    failed_login_attempts: doc.failedLoginAttempts || 0,
    locked_until: doc.lockedUntil || null,
    last_login: doc.lastLogin || null,
    created_at: doc.createdAt,
    updated_at: doc.updatedAt,
    deleted_at: doc.deletedAt || null,
  };
}

async function findById(id) {
  if (!mongoose.Types.ObjectId.isValid(String(id))) return null;
  const doc = await User.findOne({ _id: id, deletedAt: null }).lean();
  return toUserDto(doc);
}

async function findByEmail(email) {
  const doc = await User.findOne({
    email: String(email).trim().toLowerCase(),
    deletedAt: null,
  }).lean();
  return toUserDto(doc);
}

async function findByIdWithCount(id) {
  if (!mongoose.Types.ObjectId.isValid(String(id))) return null;
  const doc = await User.findOne({ _id: id, deletedAt: null }).lean();
  if (!doc) return null;
  const [categoryCount, platformCount, bucketCount] = await Promise.all([
    Category.countDocuments({ userId: doc._id, deletedAt: null }),
    Platform.countDocuments({ userId: doc._id, deletedAt: null }),
    Bucket.countDocuments({ userId: doc._id, deletedAt: null }),
  ]);
  return {
    ...toUserDto(doc),
    category_count: categoryCount,
    platform_count: platformCount,
    bucket_count: bucketCount,
  };
}

async function findAll({ search = '', status = '', role = '', sortBy = 'recent', page = 1, limit = 20 } = {}) {
  const filter = { deletedAt: null };

  if (search && search.trim()) {
    const regex = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [{ name: regex }, { email: regex }];
  }
  if (status) filter.status = status;
  if (role) filter.role = role;

  const safeLimit = Math.min(Math.max(parseInt(limit, 10) || 20, 1), 100);
  const safePage = Math.max(parseInt(page, 10) || 1, 1);
  const skip = (safePage - 1) * safeLimit;

  const sortMap = {
    recent: { createdAt: -1 },
    oldest: { createdAt: 1 },
    name: { name: 1 },
  };
  const sort = sortMap[sortBy] || { createdAt: -1 };

  const [docs, total] = await Promise.all([
    User.find(filter)
      .sort(sort)
      .skip(skip)
      .limit(safeLimit)
      .lean(),
    User.countDocuments(filter),
  ]);

  const userIds = docs.map((d) => d._id);
  const [platformCounts, categoryCounts, bucketCounts] = userIds.length
    ? await Promise.all([
        Platform.aggregate([
          { $match: { userId: { $in: userIds }, deletedAt: null } },
          { $group: { _id: '$userId', count: { $sum: 1 } } },
        ]),
        Category.aggregate([
          { $match: { userId: { $in: userIds }, deletedAt: null } },
          { $group: { _id: '$userId', count: { $sum: 1 } } },
        ]),
        Bucket.aggregate([
          { $match: { userId: { $in: userIds }, deletedAt: null } },
          { $group: { _id: '$userId', count: { $sum: 1 } } },
        ]),
      ])
    : [[], [], []];

  const platformMap = new Map(platformCounts.map((c) => [c._id.toString(), c.count]));
  const categoryMap = new Map(categoryCounts.map((c) => [c._id.toString(), c.count]));
  const bucketMap = new Map(bucketCounts.map((c) => [c._id.toString(), c.count]));

  const users = docs.map((d) => {
    const uid = d._id.toString();
    return {
      ...toUserDto(d),
      category_count: categoryMap.get(uid) || 0,
      platform_count: platformMap.get(uid) || 0,
      bucket_count: bucketMap.get(uid) || 0,
    };
  });

  if (sortBy === 'platforms') {
    users.sort((a, b) => b.platform_count - a.platform_count);
  } else if (sortBy === 'categories') {
    users.sort((a, b) => b.category_count - a.category_count);
  }

  return {
    users,
    total,
    page: safePage,
    limit: safeLimit,
    totalPages: Math.ceil(total / safeLimit) || 1,
  };
}

async function create({
  name,
  email,
  passwordHash,
  role = 'USER',
  status = 'ACTIVE',
  isVerified = false,
  verificationCodeHash = null,
  verificationCodeExpiresAt = null,
}) {
  const doc = await User.create({
    name,
    email: String(email).trim().toLowerCase(),
    passwordHash,
    role,
    status,
    isVerified,
    verificationCodeHash,
    verificationCodeExpiresAt,
  });
  return toUserDto(doc.toObject());
}

const FIELD_MAP = {
  name: 'name',
  email: 'email',
  passwordHash: 'passwordHash',
  password_hash: 'passwordHash',
  role: 'role',
  status: 'status',
  isVerified: 'isVerified',
  is_verified: 'isVerified',
  verificationCodeHash: 'verificationCodeHash',
  verification_code_hash: 'verificationCodeHash',
  verificationCodeExpiresAt: 'verificationCodeExpiresAt',
  verification_code_expires_at: 'verificationCodeExpiresAt',
  failedLoginAttempts: 'failedLoginAttempts',
  failed_login_attempts: 'failedLoginAttempts',
  lockedUntil: 'lockedUntil',
  locked_until: 'lockedUntil',
  lastLogin: 'lastLogin',
  last_login: 'lastLogin',
  deletedAt: 'deletedAt',
  deleted_at: 'deletedAt',
};

async function update(id, fields) {
  const updateSet = {};
  for (const [key, value] of Object.entries(fields)) {
    const mapped = FIELD_MAP[key];
    if (mapped) {
      updateSet[mapped] = mapped === 'email' && value ? String(value).trim().toLowerCase() : value;
    }
  }
  if (Object.keys(updateSet).length === 0) {
    return findById(id);
  }
  const doc = await User.findOneAndUpdate(
    { _id: id, deletedAt: null },
    { $set: updateSet },
    { returnDocument: 'after' }
  ).lean();
  return toUserDto(doc);
}

async function softDelete(id) {
  const doc = await User.findOneAndUpdate(
    { _id: id, deletedAt: null },
    { $set: { deletedAt: new Date(), status: 'DISABLED' } },
    { returnDocument: 'after' }
  ).lean();
  return Boolean(doc);
}

async function getStats() {
  const [totalUsers, activeUsers, disabledUsers] = await Promise.all([
    User.countDocuments({ deletedAt: null }),
    User.countDocuments({ deletedAt: null, status: 'ACTIVE' }),
    User.countDocuments({ deletedAt: null, status: 'DISABLED' }),
  ]);
  return { totalUsers, activeUsers, disabledUsers };
}

module.exports = {
  findById,
  findByEmail,
  findByIdWithCount,
  findAll,
  create,
  update,
  softDelete,
  getStats,
};
