const mongoose = require('mongoose');

const PAYMENT_METHODS = ['cash', 'card', 'upi', 'bank_transfer', 'crypto', 'other'];
const RECURRENCE_INTERVALS = ['none', 'daily', 'weekly', 'monthly', 'yearly'];

const transactionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    type: {
      type: String,
      enum: ['expense', 'income'],
      required: [true, 'Transaction type is required'],
    },
    amount: {
      type: Number,
      required: [true, 'Amount is required'],
      min: [0.01, 'Amount must be greater than 0'],
      set: (v) => Math.round(v * 100) / 100, // Store as 2 decimal places
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Category is required'],
    },
    date: {
      type: Date,
      required: [true, 'Date is required'],
      default: Date.now,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [300, 'Notes cannot exceed 300 characters'],
    },
    paymentMethod: {
      type: String,
      enum: PAYMENT_METHODS,
      default: 'card',
    },
    // Recurring transaction support
    isRecurring: {
      type: Boolean,
      default: false,
    },
    recurringInterval: {
      type: String,
      enum: RECURRENCE_INTERVALS,
      default: 'none',
    },
    recurringEndDate: {
      type: Date,
    },
    // Link recurring instances to a parent
    parentTransaction: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Transaction',
      default: null,
    },
    tags: [{
      type: String,
      trim: true,
      maxlength: 20,
    }],
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// ─── Indexes ─────────────────────────────────────────────────────────────────
transactionSchema.index({ user: 1, date: -1 }); // Primary query pattern
transactionSchema.index({ user: 1, type: 1, date: -1 }); // Type filtering
transactionSchema.index({ user: 1, category: 1, date: -1 }); // Category filtering
transactionSchema.index({ user: 1, isRecurring: 1 }); // Recurring queries

module.exports = mongoose.model('Transaction', transactionSchema);
