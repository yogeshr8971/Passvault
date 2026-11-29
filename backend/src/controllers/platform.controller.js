'use strict';

const platformService = require('../services/platform.service');

async function getStats(req, res, next) {
  try {
    const stats = await platformService.getPlatformStats(req.user.id);
    res.json({ success: true, data: stats });
  } catch (err) { next(err); }
}

async function listPlatforms(req, res, next) {
  try {
    const result = await platformService.getUserPlatforms(req.user.id, req.query);
    res.json({ success: true, data: result });
  } catch (err) { next(err); }
}

async function listTrash(req, res, next) {
  try {
    const result = await platformService.getDeletedPlatforms(req.user.id, req.query);
    res.json({ success: true, data: result });
  } catch (err) { next(err); }
}

async function getPlatform(req, res, next) {
  try {
    const platform = await platformService.getPlatformById(req.user.id, req.params.id);
    res.json({ success: true, data: platform });
  } catch (err) { next(err); }
}

async function createPlatform(req, res, next) {
  try {
    const platform = await platformService.createPlatform(req.user.id, req.body);
    res.status(201).json({ success: true, data: platform, message: 'Platform created successfully' });
  } catch (err) { next(err); }
}

async function updatePlatform(req, res, next) {
  try {
    const platform = await platformService.updatePlatform(req.user.id, req.params.id, req.body);
    res.json({ success: true, data: platform, message: 'Platform updated successfully' });
  } catch (err) { next(err); }
}

async function deletePlatform(req, res, next) {
  try {
    await platformService.deletePlatform(req.user.id, req.params.id);
    res.json({ success: true, message: 'Platform moved to trash' });
  } catch (err) { next(err); }
}

async function restorePlatform(req, res, next) {
  try {
    const platform = await platformService.restorePlatform(req.user.id, req.params.id);
    res.json({ success: true, data: platform, message: 'Platform restored' });
  } catch (err) { next(err); }
}

async function addBucket(req, res, next) {
  try {
    const bucket = await platformService.addBucket(req.user.id, req.params.id, req.body);
    res.status(201).json({ success: true, data: bucket, message: 'Bucket created' });
  } catch (err) { next(err); }
}

async function updateBucket(req, res, next) {
  try {
    const bucket = await platformService.updateBucket(
      req.user.id,
      req.params.id,
      req.params.bucketId,
      req.body
    );
    res.json({ success: true, data: bucket, message: 'Bucket updated' });
  } catch (err) { next(err); }
}

async function deleteBucket(req, res, next) {
  try {
    await platformService.deleteBucket(req.user.id, req.params.id, req.params.bucketId);
    res.json({ success: true, message: 'Bucket deleted' });
  } catch (err) { next(err); }
}

async function addCustomField(req, res, next) {
  try {
    const field = await platformService.addCustomField(req.user.id, req.params.id, req.body);
    res.status(201).json({ success: true, data: field, message: 'Custom field added' });
  } catch (err) { next(err); }
}

async function updateCustomField(req, res, next) {
  try {
    const field = await platformService.updateCustomField(
      req.user.id,
      req.params.id,
      req.params.fieldId,
      req.body
    );
    res.json({ success: true, data: field, message: 'Custom field updated' });
  } catch (err) { next(err); }
}

async function deleteCustomField(req, res, next) {
  try {
    await platformService.deleteCustomField(req.user.id, req.params.id, req.params.fieldId);
    res.json({ success: true, message: 'Custom field deleted' });
  } catch (err) { next(err); }
}

module.exports = {
  getStats,
  listPlatforms,
  listTrash,
  getPlatform,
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
