const mongoose = require('mongoose');
const transactionService = require('../services/transactionService');
const { sendSuccess, sendPaginated, buildPagination } = require('../utils/apiResponse');

const getTransactions = async (req, res, next) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const { transactions, total } = await transactionService.getTransactions(
      req.user._id,
      req.query
    );
    const pagination = buildPagination(page, limit, total);
    return sendPaginated(res, transactions, pagination, 'Transactions retrieved.');
  } catch (err) { next(err); }
};

const getTransaction = async (req, res, next) => {
  try {
    const { transactions } = await transactionService.getTransactions(req.user._id, {
      _id: req.params.id,
    });
    if (!transactions.length) return res.status(404).json({ success: false, message: 'Transaction not found.' });
    return sendSuccess(res, transactions[0]);
  } catch (err) { next(err); }
};

const createTransaction = async (req, res, next) => {
  try {
    const transaction = await transactionService.createTransaction(req.user._id, req.body);
    return sendSuccess(res, transaction, 'Transaction created.', 201);
  } catch (err) { next(err); }
};

const updateTransaction = async (req, res, next) => {
  try {
    const transaction = await transactionService.updateTransaction(
      req.user._id,
      req.params.id,
      req.body
    );
    return sendSuccess(res, transaction, 'Transaction updated.');
  } catch (err) { next(err); }
};

const deleteTransaction = async (req, res, next) => {
  try {
    await transactionService.deleteTransaction(req.user._id, req.params.id);
    return sendSuccess(res, null, 'Transaction deleted.');
  } catch (err) { next(err); }
};

// ─── Analytics Endpoints ──────────────────────────────────────────────────────

const getDashboard = async (req, res, next) => {
  try {
    const now = new Date();
    const userId = req.user._id;

    const [balance, monthlySummary, categoryBreakdown, monthlyTrend] = await Promise.all([
      transactionService.getOverallBalance(userId),
      transactionService.getMonthlySummary(userId, now.getFullYear(), now.getMonth() + 1),
      transactionService.getCategoryBreakdown(userId, {
        startDate: new Date(now.getFullYear(), now.getMonth(), 1),
        endDate: new Date(now.getFullYear(), now.getMonth() + 1, 0),
        type: 'expense',
      }),
      transactionService.getMonthlyTrend(userId, 12),
    ]);

    // Recent 5 transactions
    const { transactions: recentTransactions } = await transactionService.getTransactions(userId, {
      limit: 5,
      sortBy: 'date',
      sortOrder: 'desc',
    });

    return sendSuccess(res, {
      balance,
      monthlySummary,
      categoryBreakdown,
      monthlyTrend,
      recentTransactions,
    }, 'Dashboard data retrieved.');
  } catch (err) { next(err); }
};

const getMonthlySummary = async (req, res, next) => {
  try {
    const { year, month } = req.query;
    const now = new Date();
    const summary = await transactionService.getMonthlySummary(
      req.user._id,
      parseInt(year) || now.getFullYear(),
      parseInt(month) || now.getMonth() + 1
    );
    return sendSuccess(res, summary);
  } catch (err) { next(err); }
};

const getCategoryBreakdown = async (req, res, next) => {
  try {
    const breakdown = await transactionService.getCategoryBreakdown(req.user._id, req.query);
    return sendSuccess(res, breakdown);
  } catch (err) { next(err); }
};

const getMonthlyTrend = async (req, res, next) => {
  try {
    const months = Math.min(parseInt(req.query.months) || 12, 24);
    const trend = await transactionService.getMonthlyTrend(req.user._id, months);
    return sendSuccess(res, trend);
  } catch (err) { next(err); }
};

const exportCSV = async (req, res, next) => {
  try {
    const { transactions } = await transactionService.getTransactions(req.user._id, {
      ...req.query,
      limit: 10000,
    });

    const header = 'Date,Type,Amount,Category,Payment Method,Notes\n';
    const rows = transactions.map((t) =>
      [
        new Date(t.date).toISOString().split('T')[0],
        t.type,
        t.amount,
        t.category?.name || '',
        t.paymentMethod,
        `"${(t.notes || '').replace(/"/g, '""')}"`,
      ].join(',')
    );

    const csv = header + rows.join('\n');
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="transactions.csv"');
    res.status(200).send(csv);
  } catch (err) { next(err); }
};

module.exports = {
  getTransactions,
  getTransaction,
  createTransaction,
  updateTransaction,
  deleteTransaction,
  getDashboard,
  getMonthlySummary,
  getCategoryBreakdown,
  getMonthlyTrend,
  exportCSV,
};
