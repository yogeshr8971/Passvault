'use strict';

const userRepo = require('../repositories/user.repository');
const Category = require('../models/Category');
const platformRepo = require('../repositories/platform.repository');
const bucketRepo = require('../repositories/bucket.repository');
const refreshTokenRepo = require('../repositories/refreshToken.repository');
const settingsRepo = require('../repositories/settings.repository');
const categoryService = require('./category.service');
const platformService = require('./platform.service');
const { hashPassword } = require('../utils/hashing');
const { createError } = require('../middleware/errorHandler');

function formatAdminUser(user) {
  if (!user) return null;
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    status: user.status,
    isVerified: Boolean(user.is_verified),
    categoryCount: user.category_count ?? 0,
    platformCount: user.platform_count ?? 0,
    bucketCount: user.bucket_count ?? 0,
    category_count: user.category_count ?? 0,
    platform_count: user.platform_count ?? 0,
    bucket_count: user.bucket_count ?? 0,
    lastLogin: user.last_login || null,
    createdAt: user.created_at,
    updatedAt: user.updated_at,
  };
}

async function getStats() {
  const [userStats, totalCategories, totalPlatforms, totalBuckets] = await Promise.all([
    userRepo.getStats(),
    Category.countDocuments({ deletedAt: null }),
    platformRepo.countAllActive(),
    bucketRepo.countAllActive(),
  ]);
  return {
    ...userStats,
    totalCategories,
    totalPlatforms,
    totalBuckets,
  };
}

async function getAllUsers(query = {}) {
  const result = await userRepo.findAll({
    page: parseInt(query.page, 10) || 1,
    limit: parseInt(query.limit, 10) || 12,
    search: query.q || '',
    status: query.status || '',
    role: query.role || '',
    sortBy: query.sortBy || 'recent',
  });
  return {
    ...result,
    users: (result.users || []).map(formatAdminUser),
  };
}

async function getUserById(userId) {
  const user = await userRepo.findByIdWithCount(userId);
  if (!user) throw createError(404, 'User not found');
  return formatAdminUser(user);
}

async function createUser(data, adminId, ipAddress) {
  const { name, email, password, role = 'USER' } = data;
  const existing = await userRepo.findByEmail(email);
  if (existing) throw createError(409, 'A user with that email already exists');

  const passwordHash = await hashPassword(password);
  const user = await userRepo.create({
    name, email, passwordHash, role, status: 'ACTIVE', isVerified: true,
  });
  return formatAdminUser(user);
}

async function updateUser(userId, data, adminId, ipAddress) {
  const user = await userRepo.findById(userId);
  if (!user) throw createError(404, 'User not found');

  const updateFields = {};
  if (data.name !== undefined) updateFields.name = data.name;
  if (data.email !== undefined) updateFields.email = data.email;
  if (data.role !== undefined) updateFields.role = data.role;

  const updated = await userRepo.update(userId, updateFields);
  return formatAdminUser(updated);
}

async function setUserStatus(userId, status, adminId, ipAddress) {
  const user = await userRepo.findById(userId);
  if (!user) throw createError(404, 'User not found');
  if (String(userId) === String(adminId)) throw createError(400, 'You cannot change your own account status');

  await userRepo.update(userId, { status });
  if (status === 'DISABLED') {
    await refreshTokenRepo.revokeAllForUser(userId);
  }
}

async function resetUserPassword(userId, newPassword) {
  const user = await userRepo.findById(userId);
  if (!user) throw createError(404, 'User not found');

  const passwordHash = await hashPassword(newPassword);
  await userRepo.update(userId, { passwordHash });
  await refreshTokenRepo.revokeAllForUser(userId);
}

async function deleteUser(userId, adminId) {
  if (String(userId) === String(adminId)) throw createError(400, 'You cannot delete your own account');
  const user = await userRepo.findById(userId);
  if (!user) throw createError(404, 'User not found');

  await userRepo.softDelete(userId);
  await refreshTokenRepo.revokeAllForUser(userId);
}

async function getSettings() {
  return settingsRepo.getAll();
}

async function updateSettings(entries) {
  return settingsRepo.updateMany(entries);
}

async function ensureUserExists(userId) {
  const user = await userRepo.findById(userId);
  if (!user) throw createError(404, 'User not found');
  return user;
}

async function getUserCategories(userId) {
  await ensureUserExists(userId);
  return categoryService.getCategories(userId);
}

async function getUserCategoryById(userId, categoryId) {
  await ensureUserExists(userId);
  return categoryService.getCategoryById(userId, categoryId);
}

async function createUserCategory(userId, data) {
  await ensureUserExists(userId);
  return categoryService.createCategory(userId, data);
}

async function updateUserCategory(userId, categoryId, data) {
  await ensureUserExists(userId);
  return categoryService.updateCategory(userId, categoryId, data);
}

async function deleteUserCategory(userId, categoryId) {
  await ensureUserExists(userId);
  return categoryService.deleteCategory(userId, categoryId);
}

async function getUserPlatforms(userId, query = {}) {
  await ensureUserExists(userId);
  return platformService.getUserPlatforms(userId, query);
}

async function getUserPlatformById(userId, platformId) {
  await ensureUserExists(userId);
  return platformService.getPlatformById(userId, platformId);
}

async function createUserPlatform(userId, data) {
  await ensureUserExists(userId);
  return platformService.createPlatform(userId, data);
}

async function updateUserPlatform(userId, platformId, data) {
  await ensureUserExists(userId);
  return platformService.updatePlatform(userId, platformId, data);
}

async function deleteUserPlatform(userId, platformId) {
  await ensureUserExists(userId);
  return platformService.deletePlatform(userId, platformId);
}

async function addUserBucket(userId, platformId, data) {
  await ensureUserExists(userId);
  return platformService.addBucket(userId, platformId, data);
}

async function updateUserBucket(userId, platformId, bucketId, data) {
  await ensureUserExists(userId);
  return platformService.updateBucket(userId, platformId, bucketId, data);
}

async function deleteUserBucket(userId, platformId, bucketId) {
  await ensureUserExists(userId);
  return platformService.deleteBucket(userId, platformId, bucketId);
}

async function addUserCustomField(userId, platformId, data) {
  await ensureUserExists(userId);
  return platformService.addCustomField(userId, platformId, data);
}

async function updateUserCustomField(userId, platformId, fieldId, data) {
  await ensureUserExists(userId);
  return platformService.updateCustomField(userId, platformId, fieldId, data);
}

async function deleteUserCustomField(userId, platformId, fieldId) {
  await ensureUserExists(userId);
  return platformService.deleteCustomField(userId, platformId, fieldId);
}

module.exports = {
  getStats,
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  setUserStatus,
  resetUserPassword,
  deleteUser,
  getSettings,
  updateSettings,
  getUserCategories,
  getUserCategoryById,
  createUserCategory,
  updateUserCategory,
  deleteUserCategory,
  getUserPlatforms,
  getUserPlatformById,
  createUserPlatform,
  updateUserPlatform,
  deleteUserPlatform,
  addUserBucket,
  updateUserBucket,
  deleteUserBucket,
  addUserCustomField,
  updateUserCustomField,
  deleteUserCustomField,
};
