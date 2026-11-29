'use strict';

const express = require('express');
const router = express.Router();

const categoryController = require('../controllers/category.controller');
const { authenticate } = require('../middleware/auth');
const { validate, validateObjectIdParam } = require('../middleware/validate');
const { z } = require('zod');

const categorySchema = z.object({
  name: z.string().trim().min(1).max(80),
  color: z.string().trim().max(30).optional().default('#4f46e5'),
  icon: z.string().trim().max(50).optional().default('folder'),
});
const updateCategorySchema = categorySchema.partial();

router.use(authenticate);

router.get('/', categoryController.listCategories);
router.get('/:id', validateObjectIdParam('id'), categoryController.getCategory);
router.post('/', validate(categorySchema), categoryController.createCategory);
router.put('/:id', validateObjectIdParam('id'), validate(updateCategorySchema), categoryController.updateCategory);
router.delete('/:id', validateObjectIdParam('id'), categoryController.deleteCategory);

module.exports = router;
