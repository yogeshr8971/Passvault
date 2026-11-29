'use strict';

const mongoose = require('mongoose');
const Bucket = require('../models/Bucket');

function toBucketDto(doc) {
  if (!doc) return null;
  return {
    id: doc._id.toString(),
    userId: doc.userId.toString(),
    platformId: doc.platformId.toString(),
    bucketName: doc.bucketName,
    emailOrUsername: doc.emailOrUsername || '',
    encryptedPassword: doc.encryptedPassword || null,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

async function findAllByPlatformId(platformId) {
  if (!mongoose.Types.ObjectId.isValid(String(platformId))) return [];
  const docs = await Bucket.find({ platformId, deletedAt: null })
    .sort({ createdAt: 1 })
    .lean();
  return docs.map(toBucketDto);
}

async function findById(id) {
  if (!mongoose.Types.ObjectId.isValid(String(id))) return null;
  const doc = await Bucket.findOne({ _id: id, deletedAt: null }).lean();
  return toBucketDto(doc);
}

async function create({ userId, platformId, bucketName = 'Bucket 1', emailOrUsername = '', encryptedPassword = null }) {
  const doc = await Bucket.create({
    userId,
    platformId,
    bucketName: String(bucketName || 'Bucket 1').trim(),
    emailOrUsername: String(emailOrUsername || '').trim(),
    encryptedPassword,
  });
  return toBucketDto(doc.toObject());
}

async function update(id, fields) {
  const updateSet = {};
  if (fields.bucketName !== undefined) updateSet.bucketName = String(fields.bucketName).trim();
  if (fields.emailOrUsername !== undefined) updateSet.emailOrUsername = String(fields.emailOrUsername).trim();
  if (fields.encryptedPassword !== undefined) updateSet.encryptedPassword = fields.encryptedPassword;

  const doc = await Bucket.findOneAndUpdate(
    { _id: id, deletedAt: null },
    { $set: updateSet },
    { returnDocument: 'after' }
  ).lean();
  return toBucketDto(doc);
}

async function softDelete(id) {
  const doc = await Bucket.findOneAndUpdate(
    { _id: id, deletedAt: null },
    { $set: { deletedAt: new Date() } },
    { returnDocument: 'after' }
  ).lean();
  return Boolean(doc);
}

async function countByPlatformId(platformId) {
  if (!mongoose.Types.ObjectId.isValid(String(platformId))) return 0;
  return Bucket.countDocuments({ platformId, deletedAt: null });
}

async function countByPlatformIds(platformIds) {
  if (!platformIds.length) return new Map();
  const oids = platformIds.map((id) => new mongoose.Types.ObjectId(String(id)));
  const counts = await Bucket.aggregate([
    { $match: { platformId: { $in: oids }, deletedAt: null } },
    { $group: { _id: '$platformId', count: { $sum: 1 } } },
  ]);
  return new Map(counts.map((c) => [c._id.toString(), c.count]));
}

async function countByUserId(userId) {
  return Bucket.countDocuments({ userId, deletedAt: null });
}

async function countAllActive() {
  return Bucket.countDocuments({ deletedAt: null });
}

module.exports = {
  findAllByPlatformId,
  findById,
  create,
  update,
  softDelete,
  countByPlatformId,
  countByPlatformIds,
  countByUserId,
  countAllActive,
};
