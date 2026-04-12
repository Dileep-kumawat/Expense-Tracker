const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { categoryValidator, mongoIdParam } = require('../middleware/validate');
const {
  getCategories, createCategory, updateCategory, deleteCategory,
} = require('../controllers/categoryController');

router.use(protect);

router.route('/').get(getCategories).post(categoryValidator, createCategory);
router.route('/:id')
  .put(mongoIdParam('id'), categoryValidator, updateCategory)
  .patch(mongoIdParam('id'), updateCategory)
  .delete(mongoIdParam('id'), deleteCategory);

module.exports = router;
