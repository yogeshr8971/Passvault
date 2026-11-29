'use strict';

const categoryRepo = require('../repositories/category.repository');
const { createError } = require('../middleware/errorHandler');

async function getCategories(userId) {
  return categoryRepo.findAllByUserId(userId);
}

async function getCategoryById(userId, categoryId) {
  const existing = await categoryRepo.findById(categoryId);
  if (!existing) throw createError(404, 'Category not found');
  if (existing.userId !== String(userId)) throw createError(403, 'Not authorized to access this category');
  return existing;
}

async function createCategory(userId, { name, color, icon }) {
  const existing = await categoryRepo.findByNameForUser(userId, name);
  if (existing) throw createError(409, `Category "${name}" already exists`);

  return categoryRepo.create({ userId, name, color, icon });
}

async function updateCategory(userId, categoryId, { name, color, icon }) {
  const existing = await categoryRepo.findById(categoryId);
  if (!existing) throw createError(404, 'Category not found');
  if (existing.userId !== String(userId)) throw createError(403, 'Not authorized to edit this category');

  if (name && name !== existing.name) {
    const dup = await categoryRepo.findByNameForUser(userId, name);
    if (dup && dup.id !== categoryId) throw createError(409, `Category "${name}" already exists`);
  }

  return categoryRepo.update(categoryId, { name, color, icon });
}

async function deleteCategory(userId, categoryId) {
  const existing = await categoryRepo.findById(categoryId);
  if (!existing) throw createError(404, 'Category not found');
  if (existing.userId !== String(userId)) throw createError(403, 'Not authorized to delete this category');

  // Uncategorize platforms in this category (don't delete them)
  const platformRepo = require('../repositories/platform.repository');
  await platformRepo.uncategorizeByCategoryId(userId, categoryId);

  await categoryRepo.softDelete(categoryId);
}

module.exports = { getCategories, getCategoryById, createCategory, updateCategory, deleteCategory };
