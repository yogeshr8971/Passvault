'use strict';

const adminService = require('../services/admin.service');

async function getStats(req, res, next) {
  try {
    res.json({ success: true, data: await adminService.getStats() });
  } catch (err) { next(err); }
}

async function listUsers(req, res, next) {
  try {
    res.json({ success: true, data: await adminService.getAllUsers(req.query) });
  } catch (err) { next(err); }
}

async function getUser(req, res, next) {
  try {
    res.json({ success: true, data: await adminService.getUserById(req.params.id) });
  } catch (err) { next(err); }
}

async function createUser(req, res, next) {
  try {
    const user = await adminService.createUser(req.body, req.user.id);
    res.status(201).json({ success: true, data: user, message: 'User created successfully' });
  } catch (err) { next(err); }
}

async function updateUser(req, res, next) {
  try {
    const user = await adminService.updateUser(req.params.id, req.body);
    res.json({ success: true, data: user, message: 'User updated successfully' });
  } catch (err) { next(err); }
}

async function setUserStatus(req, res, next) {
  try {
    await adminService.setUserStatus(req.params.id, req.body.status, req.user.id);
    res.json({ success: true, message: `User ${req.body.status === 'ACTIVE' ? 'enabled' : 'disabled'} successfully` });
  } catch (err) { next(err); }
}

async function resetUserPassword(req, res, next) {
  try {
    await adminService.resetUserPassword(req.params.id, req.body.newPassword);
    res.json({ success: true, message: 'Password reset successfully' });
  } catch (err) { next(err); }
}

async function deleteUser(req, res, next) {
  try {
    await adminService.deleteUser(req.params.id, req.user.id);
    res.json({ success: true, message: 'User deleted' });
  } catch (err) { next(err); }
}

async function getSettings(req, res, next) {
  try {
    res.json({ success: true, data: await adminService.getSettings() });
  } catch (err) { next(err); }
}

async function updateSettings(req, res, next) {
  try {
    const updated = await adminService.updateSettings(req.body);
    res.json({ success: true, data: updated, message: 'Settings updated' });
  } catch (err) { next(err); }
}

// ── Admin Hierarchy Inspection & Management ─────────────────────────────────

async function listUserCategories(req, res, next) {
  try {
    const categories = await adminService.getUserCategories(req.params.id);
    res.json({ success: true, data: categories });
  } catch (err) { next(err); }
}

async function getUserCategory(req, res, next) {
  try {
    const category = await adminService.getUserCategoryById(req.params.id, req.params.categoryId);
    res.json({ success: true, data: category });
  } catch (err) { next(err); }
}

async function createUserCategory(req, res, next) {
  try {
    const category = await adminService.createUserCategory(req.params.id, req.body);
    res.status(201).json({ success: true, data: category, message: 'Category created' });
  } catch (err) { next(err); }
}

async function updateUserCategory(req, res, next) {
  try {
    const category = await adminService.updateUserCategory(req.params.id, req.params.categoryId, req.body);
    res.json({ success: true, data: category, message: 'Category updated' });
  } catch (err) { next(err); }
}

async function deleteUserCategory(req, res, next) {
  try {
    await adminService.deleteUserCategory(req.params.id, req.params.categoryId);
    res.json({ success: true, message: 'Category deleted' });
  } catch (err) { next(err); }
}

async function listUserPlatforms(req, res, next) {
  try {
    const data = await adminService.getUserPlatforms(req.params.id, req.query);
    res.json({ success: true, data });
  } catch (err) { next(err); }
}

async function getUserPlatform(req, res, next) {
  try {
    const platform = await adminService.getUserPlatformById(req.params.id, req.params.platformId);
    res.json({ success: true, data: platform });
  } catch (err) { next(err); }
}

async function createUserPlatform(req, res, next) {
  try {
    const platform = await adminService.createUserPlatform(req.params.id, req.body);
    res.status(201).json({ success: true, data: platform, message: 'Platform created' });
  } catch (err) { next(err); }
}

async function updateUserPlatform(req, res, next) {
  try {
    const platform = await adminService.updateUserPlatform(req.params.id, req.params.platformId, req.body);
    res.json({ success: true, data: platform, message: 'Platform updated' });
  } catch (err) { next(err); }
}

async function deleteUserPlatform(req, res, next) {
  try {
    await adminService.deleteUserPlatform(req.params.id, req.params.platformId);
    res.json({ success: true, message: 'Platform deleted' });
  } catch (err) { next(err); }
}

async function addUserBucket(req, res, next) {
  try {
    const bucket = await adminService.addUserBucket(req.params.id, req.params.platformId, req.body);
    res.status(201).json({ success: true, data: bucket, message: 'Bucket created' });
  } catch (err) { next(err); }
}

async function updateUserBucket(req, res, next) {
  try {
    const bucket = await adminService.updateUserBucket(
      req.params.id,
      req.params.platformId,
      req.params.bucketId,
      req.body
    );
    res.json({ success: true, data: bucket, message: 'Bucket updated' });
  } catch (err) { next(err); }
}

async function deleteUserBucket(req, res, next) {
  try {
    await adminService.deleteUserBucket(req.params.id, req.params.platformId, req.params.bucketId);
    res.json({ success: true, message: 'Bucket deleted' });
  } catch (err) { next(err); }
}

async function addUserCustomField(req, res, next) {
  try {
    const field = await adminService.addUserCustomField(req.params.id, req.params.platformId, req.body);
    res.status(201).json({ success: true, data: field, message: 'Custom field added' });
  } catch (err) { next(err); }
}

async function updateUserCustomField(req, res, next) {
  try {
    const field = await adminService.updateUserCustomField(
      req.params.id,
      req.params.platformId,
      req.params.fieldId,
      req.body
    );
    res.json({ success: true, data: field, message: 'Custom field updated' });
  } catch (err) { next(err); }
}

async function deleteUserCustomField(req, res, next) {
  try {
    await adminService.deleteUserCustomField(req.params.id, req.params.platformId, req.params.fieldId);
    res.json({ success: true, message: 'Custom field deleted' });
  } catch (err) { next(err); }
}

module.exports = {
  getStats,
  listUsers,
  getUser,
  createUser,
  updateUser,
  setUserStatus,
  resetUserPassword,
  deleteUser,
  getSettings,
  updateSettings,
  listUserCategories,
  getUserCategory,
  createUserCategory,
  updateUserCategory,
  deleteUserCategory,
  listUserPlatforms,
  getUserPlatform,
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
