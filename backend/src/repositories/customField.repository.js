'use strict';

const mongoose = require('mongoose');
const CustomField = require('../models/CustomField');

function toCustomFieldDto(doc) {
  if (!doc) return null;
  return {
    id: doc._id.toString(),
    userId: doc.userId.toString(),
    platformId: doc.platformId.toString(),
    fieldLabel: doc.fieldLabel,
    fieldType: doc.fieldType || 'text',
    encryptedValue: doc.encryptedValue || null,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

async function findAllByPlatformId(platformId) {
  if (!mongoose.Types.ObjectId.isValid(String(platformId))) return [];
  const docs = await CustomField.find({ platformId, deletedAt: null })
    .sort({ createdAt: 1 })
    .lean();
  return docs.map(toCustomFieldDto);
}

async function findById(id) {
  if (!mongoose.Types.ObjectId.isValid(String(id))) return null;
  const doc = await CustomField.findOne({ _id: id, deletedAt: null }).lean();
  return toCustomFieldDto(doc);
}

async function create({ userId, platformId, fieldLabel, fieldType = 'text', encryptedValue = null }) {
  const doc = await CustomField.create({
    userId,
    platformId,
    fieldLabel: String(fieldLabel).trim(),
    fieldType: fieldType || 'text',
    encryptedValue,
  });
  return toCustomFieldDto(doc.toObject());
}

async function createMany(items = []) {
  if (!items.length) return [];
  const docs = await CustomField.insertMany(items);
  return docs.map((d) => toCustomFieldDto(d.toObject()));
}

async function update(id, fields) {
  const updateSet = {};
  if (fields.fieldLabel !== undefined) updateSet.fieldLabel = String(fields.fieldLabel).trim();
  if (fields.fieldType !== undefined) updateSet.fieldType = fields.fieldType;
  if (fields.encryptedValue !== undefined) updateSet.encryptedValue = fields.encryptedValue;

  const doc = await CustomField.findOneAndUpdate(
    { _id: id, deletedAt: null },
    { $set: updateSet },
    { returnDocument: 'after' }
  ).lean();
  return toCustomFieldDto(doc);
}

async function softDelete(id) {
  const doc = await CustomField.findOneAndUpdate(
    { _id: id, deletedAt: null },
    { $set: { deletedAt: new Date() } },
    { returnDocument: 'after' }
  ).lean();
  return Boolean(doc);
}

async function countByPlatformIds(platformIds) {
  if (!platformIds.length) return new Map();
  const oids = platformIds.map((id) => new mongoose.Types.ObjectId(String(id)));
  const counts = await CustomField.aggregate([
    { $match: { platformId: { $in: oids }, deletedAt: null } },
    { $group: { _id: '$platformId', count: { $sum: 1 } } },
  ]);
  return new Map(counts.map((c) => [c._id.toString(), c.count]));
}

module.exports = {
  findAllByPlatformId,
  findById,
  create,
  createMany,
  update,
  softDelete,
  countByPlatformIds,
};
