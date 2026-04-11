const { body } = require('express-validator');
const mongoose = require('mongoose');

const isValidObjectId = (value) => mongoose.Types.ObjectId.isValid(value);

exports.createTransactionValidator = [
    // type validation
    body('type')
        .notEmpty().withMessage('type is required')
        .isIn(['income', 'expense']).withMessage('type must be income or expense'),

    // amount validation
    body('amount')
        .notEmpty().withMessage('amount is required')
        .isFloat({ min: 0 }).withMessage('amount must be a number >= 0'),

    // category validation
    body('category')
        .notEmpty().withMessage('category is required')
        .isIn(['Food', 'Travel', 'Shopping', 'Salary', 'Other'])
        .withMessage('Invalid category'),

    // description (optional but sanitized)
    body('description')
        .optional()
        .isString().withMessage('description must be a string')
        .trim(),

    // date validation
    body('date')
        .notEmpty().withMessage('date is required')
        .isISO8601().withMessage('date must be a valid ISO date')
        .toDate()
];

exports.updateTransactionValidator = [
    body('type')
        .optional()
        .isIn(['income', 'expense']).withMessage('type must be income or expense'),

    body('amount')
        .optional()
        .isFloat({ min: 0 }).withMessage('amount must be >= 0'),

    body('category')
        .optional()
        .isIn(['Food', 'Travel', 'Shopping', 'Salary', 'Other'])
        .withMessage('Invalid category'),

    body('description')
        .optional()
        .isString().withMessage('description must be a string')
        .trim(),

    body('date')
        .optional()
        .isISO8601().withMessage('date must be a valid ISO date')
        .toDate()
];
