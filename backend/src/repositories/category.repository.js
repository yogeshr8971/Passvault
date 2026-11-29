'use strict';

const mongoose = require('mongoose');
const Category = require('../models/Category');
const Platform = require('../models/Platform');

function toCategoryDto(doc, platformCount = 0) {
  if (!doc) return null;
  return {
    id: doc._id.toString(),
    userId: doc.userId.toString(),
    name: doc.name,
    color: doc.color || '#4f46e5',
    icon: doc.icon || 'folder',
    platformCount,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

async function findAllByUserId(userId) {
  const uid = new mongoose.Types.ObjectId(String(userId));
  const [docs, counts] = await Promise.all([
    Category.find({ userId: uid, deletedAt: null }).sort({ name: 1 }).lean(),
    Platform.aggregate([
      { $match: { userId: uid, deletedAt: null, categoryId: { $ne: null } } },
      { $group: { _id: '$categoryId', count: { $sum: 1 } } },
    ]),
  ]);

  const countMap = new Map(counts.map((c) => [c._id.toString(), c.count]));
  return docs.map((d) => toCategoryDto(d, countMap.get(d._id.toString()) || 0));
}

async function findById(id) {
  if (!mongoose.Types.ObjectId.isValid(String(id))) return null;
  const doc = await Category.findOne({ _id: id, deletedAt: null }).lean();
  return toCategoryDto(doc);
}

async function findByNameForUser(userId, name) {
  const escaped = String(name).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const doc = await Category.findOne({
    userId,
    deletedAt: null,
    name: new RegExp(`^${escaped}$`, 'i'),
  }).lean();
  return toCategoryDto(doc);
}

async function create({ userId, name, color = '#4f46e5', icon = 'folder' }) {
  const doc = await Category.create({
    userId,
    name: String(name).trim(),
    color,
    icon,
  });
  return toCategoryDto(doc.toObject(), 0);
}

async function update(id, { name, color, icon }) {
  const updateSet = {};
  if (name !== undefined) updateSet.name = String(name).trim();
  if (color !== undefined) updateSet.color = color;
  if (icon !== undefined) updateSet.icon = icon;

  const doc = await Category.findOneAndUpdate(
    { _id: id, deletedAt: null },
    { $set: updateSet },
    { returnDocument: 'after' }
  ).lean();
  return toCategoryDto(doc);
}

async function softDelete(id) {
  const doc = await Category.findOneAndUpdate(
    { _id: id, deletedAt: null },
    { $set: { deletedAt: new Date() } },
    { returnDocument: 'after' }
  ).lean();
  return Boolean(doc);
}

async function countByUserId(userId) {
  return Category.countDocuments({ userId, deletedAt: null });
}

module.exports = {
  findAllByUserId,
  findById,
  findByNameForUser,
  create,
  update,
  softDelete,
  countByUserId,
};
