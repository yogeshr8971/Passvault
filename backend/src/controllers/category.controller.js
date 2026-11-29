'use strict';

const categoryService = require('../services/category.service');

function getIp(req) {
  return req.ip || req.headers['x-forwarded-for'] || 'unknown';
}

async function listCategories(req, res, next) {
  try {
    const categories = await categoryService.getCategories(req.user.id);
    res.json({ success: true, data: categories });
  } catch (err) { next(err); }
}

async function getCategory(req, res, next) {
  try {
    const category = await categoryService.getCategoryById(req.user.id, req.params.id);
    res.json({ success: true, data: category });
  } catch (err) { next(err); }
}

async function createCategory(req, res, next) {
  try {
    const category = await categoryService.createCategory(req.user.id, req.body);
    res.status(201).json({ success: true, data: category, message: 'Category created' });
  } catch (err) { next(err); }
}

async function updateCategory(req, res, next) {
  try {
    const category = await categoryService.updateCategory(req.user.id, req.params.id, req.body);
    res.json({ success: true, data: category, message: 'Category updated' });
  } catch (err) { next(err); }
}

async function deleteCategory(req, res, next) {
  try {
    await categoryService.deleteCategory(req.user.id, req.params.id);
    res.json({ success: true, message: 'Category deleted. All platforms in this category are now uncategorized.' });
  } catch (err) { next(err); }
}

module.exports = { listCategories, getCategory, createCategory, updateCategory, deleteCategory };
