const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { transactionValidator, mongoIdParam } = require('../middleware/validate');
const {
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
} = require('../controllers/transactionController');

// All routes require auth
router.use(protect);

// Analytics routes (before /:id to avoid route conflicts)
router.get('/dashboard', getDashboard);
router.get('/analytics/summary', getMonthlySummary);
router.get('/analytics/breakdown', getCategoryBreakdown);
router.get('/analytics/trend', getMonthlyTrend);
router.get('/export/csv', exportCSV);

// CRUD
router.route('/')
  .get(getTransactions)
  .post(transactionValidator, createTransaction);

router.route('/:id')
  .get(mongoIdParam('id'), getTransaction)
  .put(mongoIdParam('id'), transactionValidator, updateTransaction)
  .patch(mongoIdParam('id'), updateTransaction)
  .delete(mongoIdParam('id'), deleteTransaction);

module.exports = router;
