const Transaction = require('../models/Transaction');
const Category = require('../models/Category');
const { AppError } = require('../middleware/errorHandler');

/**
 * Build a MongoDB filter object from query params.
 */
const buildFilter = (userId, { type, category, startDate, endDate, search, paymentMethod }) => {
  const filter = { user: userId };

  if (type && ['expense', 'income'].includes(type)) filter.type = type;
  if (category) filter.category = category;
  if (paymentMethod) filter.paymentMethod = paymentMethod;

  if (startDate || endDate) {
    filter.date = {};
    if (startDate) filter.date.$gte = new Date(startDate);
    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      filter.date.$lte = end;
    }
  }

  if (search) {
    filter.notes = { $regex: search, $options: 'i' };
  }

  return filter;
};

/**
 * Get paginated, filtered transactions.
 */
const getTransactions = async (userId, queryParams) => {
  const { page = 1, limit = 20, sortBy = 'date', sortOrder = 'desc' } = queryParams;
  const filter = buildFilter(userId, queryParams);

  const skip = (parseInt(page, 10) - 1) * Math.min(parseInt(limit, 10), 100);
  const pageSize = Math.min(parseInt(limit, 10), 100);
  const sort = { [sortBy]: sortOrder === 'asc' ? 1 : -1 };

  const [transactions, total] = await Promise.all([
    Transaction.find(filter)
      .populate('category', 'name color icon type')
      .sort(sort)
      .skip(skip)
      .limit(pageSize)
      .lean(),
    Transaction.countDocuments(filter),
  ]);

  return { transactions, total };
};

/**
 * Create a new transaction, with optional recurring expansion.
 */
const createTransaction = async (userId, data) => {
  // Verify the category belongs to the user
  const category = await Category.findOne({ _id: data.category, user: userId });
  if (!category) throw new AppError('Category not found or does not belong to you.', 404);

  const transaction = await Transaction.create({ ...data, user: userId });
  await transaction.populate('category', 'name color icon type');

  return transaction;
};

/**
 * Update a transaction by ID (user-scoped).
 */
const updateTransaction = async (userId, transactionId, updates) => {
  if (updates.category) {
    const category = await Category.findOne({ _id: updates.category, user: userId });
    if (!category) throw new AppError('Category not found or does not belong to you.', 404);
  }

  const transaction = await Transaction.findOneAndUpdate(
    { _id: transactionId, user: userId },
    updates,
    { new: true, runValidators: true }
  ).populate('category', 'name color icon type');

  if (!transaction) throw new AppError('Transaction not found.', 404);
  return transaction;
};

/**
 * Delete a transaction by ID (user-scoped).
 */
const deleteTransaction = async (userId, transactionId) => {
  const transaction = await Transaction.findOneAndDelete({ _id: transactionId, user: userId });
  if (!transaction) throw new AppError('Transaction not found.', 404);
  return transaction;
};

/**
 * Monthly summary: total income, expense, balance.
 */
const getMonthlySummary = async (userId, year, month) => {
  const start = new Date(year, month - 1, 1);
  const end = new Date(year, month, 0, 23, 59, 59, 999);

  const result = await Transaction.aggregate([
    { $match: { user: userId, date: { $gte: start, $lte: end } } },
    {
      $group: {
        _id: '$type',
        total: { $sum: '$amount' },
        count: { $sum: 1 },
      },
    },
  ]);

  const summary = { income: 0, expense: 0, balance: 0, incomeCount: 0, expenseCount: 0 };
  result.forEach((r) => {
    if (r._id === 'income') { summary.income = r.total; summary.incomeCount = r.count; }
    if (r._id === 'expense') { summary.expense = r.total; summary.expenseCount = r.count; }
  });
  summary.balance = summary.income - summary.expense;
  return summary;
};

/**
 * Expense breakdown by category for a date range.
 */
const getCategoryBreakdown = async (userId, { startDate, endDate, type = 'expense' }) => {
  const filter = { user: userId, type };
  if (startDate || endDate) {
    filter.date = {};
    if (startDate) filter.date.$gte = new Date(startDate);
    if (endDate) filter.date.$lte = new Date(endDate);
  }

  return Transaction.aggregate([
    { $match: filter },
    {
      $group: {
        _id: '$category',
        total: { $sum: '$amount' },
        count: { $sum: 1 },
      },
    },
    {
      $lookup: {
        from: 'categories',
        localField: '_id',
        foreignField: '_id',
        as: 'category',
      },
    },
    { $unwind: '$category' },
    {
      $project: {
        _id: 0,
        categoryId: '$_id',
        name: '$category.name',
        color: '$category.color',
        icon: '$category.icon',
        total: 1,
        count: 1,
      },
    },
    { $sort: { total: -1 } },
  ]);
};

/**
 * Monthly trend data for the past N months (income vs expense).
 */
const getMonthlyTrend = async (userId, months = 12) => {
  const startDate = new Date();
  startDate.setMonth(startDate.getMonth() - months + 1);
  startDate.setDate(1);
  startDate.setHours(0, 0, 0, 0);

  return Transaction.aggregate([
    { $match: { user: userId, date: { $gte: startDate } } },
    {
      $group: {
        _id: {
          year: { $year: '$date' },
          month: { $month: '$date' },
          type: '$type',
        },
        total: { $sum: '$amount' },
      },
    },
    {
      $group: {
        _id: { year: '$_id.year', month: '$_id.month' },
        items: { $push: { type: '$_id.type', total: '$total' } },
      },
    },
    {
      $project: {
        _id: 0,
        year: '$_id.year',
        month: '$_id.month',
        income: {
          $ifNull: [
            { $arrayElemAt: [{ $filter: { input: '$items', as: 'i', cond: { $eq: ['$$i.type', 'income'] } } }, 0] },
            { total: 0 },
          ],
        },
        expense: {
          $ifNull: [
            { $arrayElemAt: [{ $filter: { input: '$items', as: 'i', cond: { $eq: ['$$i.type', 'expense'] } } }, 0] },
            { total: 0 },
          ],
        },
      },
    },
    {
      $project: {
        year: 1,
        month: 1,
        income: '$income.total',
        expense: '$expense.total',
      },
    },
    { $sort: { year: 1, month: 1 } },
  ]);
};

/**
 * Overall balance (all time) for a user.
 */
const getOverallBalance = async (userId) => {
  const result = await Transaction.aggregate([
    { $match: { user: userId } },
    {
      $group: {
        _id: '$type',
        total: { $sum: '$amount' },
      },
    },
  ]);

  let income = 0, expense = 0;
  result.forEach((r) => {
    if (r._id === 'income') income = r.total;
    if (r._id === 'expense') expense = r.total;
  });

  return { income, expense, balance: income - expense };
};

module.exports = {
  getTransactions,
  createTransaction,
  updateTransaction,
  deleteTransaction,
  getMonthlySummary,
  getCategoryBreakdown,
  getMonthlyTrend,
  getOverallBalance,
};
