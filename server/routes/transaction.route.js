const express = require("express");
const authMiddleware = require("../middlewares/auth.middleware");
const {
    createController,
    getController,
    updateController,
    deleteController
} = require("../controllers/transaction.controller");

const {
    createTransactionValidator,
    updateTransactionValidator
} = require("../validators/transaction.validator");

const { validate } = require("../middlewares/validate.middleware");

const transactionRoute = express.Router();

/**
 * @route   POST /api/transactions
 * @desc    Create a new transaction (income or expense)
 * @access  Private (requires authentication)
 * @body    { amount, type, category, description?, date }
 */
transactionRoute.post(
    '/',
    authMiddleware,
    createTransactionValidator,
    validate,
    createController
);

/**
 * @route   GET /api/transactions
 * @desc    Get all transactions for logged-in user with filters & pagination
 * @access  Private
 * @query   ?page=1
 *          ?limit=10 (max 50)
 *          ?type=income|expense
 *          ?month=YYYY-MM
 */
transactionRoute.get(
    '/',
    authMiddleware,
    getController
);

/**
 * @route   PUT /api/transactions/:id
 * @desc    Update a specific transaction (partial update allowed)
 * @access  Private
 * @params  id (transaction ID)
 * @body    Any of: { amount, type, category, description, date }
 */
transactionRoute.put(
    '/:id',
    authMiddleware,
    updateTransactionValidator,
    validate,
    updateController
);

/**
 * @route   DELETE /api/transactions/:id
 * @desc    Delete a specific transaction
 * @access  Private
 * @params  id (transaction ID)
 */
transactionRoute.delete(
    '/:id',
    authMiddleware,
    deleteController
);

module.exports = transactionRoute;