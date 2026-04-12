const Category = require('../models/Category');
const Transaction = require('../models/Transaction');
const { AppError } = require('../middleware/errorHandler');

const getCategories = async (userId, type) => {
  const filter = { user: userId };
  if (type) filter.type = { $in: [type, 'both'] };
  return Category.find(filter).sort({ isDefault: -1, name: 1 }).lean();
};

const createCategory = async (userId, data) => {
  const existing = await Category.findOne({ user: userId, name: data.name });
  if (existing) throw new AppError('A category with this name already exists.', 409);
  return Category.create({ ...data, user: userId, isDefault: false });
};

const updateCategory = async (userId, categoryId, updates) => {
  // Prevent renaming to an existing category name
  if (updates.name) {
    const existing = await Category.findOne({
      user: userId,
      name: updates.name,
      _id: { $ne: categoryId },
    });
    if (existing) throw new AppError('A category with this name already exists.', 409);
  }

  const category = await Category.findOneAndUpdate(
    { _id: categoryId, user: userId },
    updates,
    { new: true, runValidators: true }
  );
  if (!category) throw new AppError('Category not found.', 404);
  return category;
};

const deleteCategory = async (userId, categoryId) => {
  const category = await Category.findOne({ _id: categoryId, user: userId });
  if (!category) throw new AppError('Category not found.', 404);

  // Prevent deletion if transactions exist under this category
  const txCount = await Transaction.countDocuments({ user: userId, category: categoryId });
  if (txCount > 0) {
    throw new AppError(
      `Cannot delete category with ${txCount} associated transactions. Reassign them first.`,
      400
    );
  }

  await category.deleteOne();
  return category;
};

module.exports = { getCategories, createCategory, updateCategory, deleteCategory };
