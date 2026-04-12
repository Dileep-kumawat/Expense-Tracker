// categoryController.js
const categoryService = require('../services/categoryService');
const { sendSuccess } = require('../utils/apiResponse');

const getCategories = async (req, res, next) => {
  try {
    const categories = await categoryService.getCategories(req.user._id, req.query.type);
    return sendSuccess(res, categories);
  } catch (err) { next(err); }
};

const createCategory = async (req, res, next) => {
  try {
    const category = await categoryService.createCategory(req.user._id, req.body);
    return sendSuccess(res, category, 'Category created.', 201);
  } catch (err) { next(err); }
};

const updateCategory = async (req, res, next) => {
  try {
    const category = await categoryService.updateCategory(req.user._id, req.params.id, req.body);
    return sendSuccess(res, category, 'Category updated.');
  } catch (err) { next(err); }
};

const deleteCategory = async (req, res, next) => {
  try {
    await categoryService.deleteCategory(req.user._id, req.params.id);
    return sendSuccess(res, null, 'Category deleted.');
  } catch (err) { next(err); }
};

module.exports = { getCategories, createCategory, updateCategory, deleteCategory };
