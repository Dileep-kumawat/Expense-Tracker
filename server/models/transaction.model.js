const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true
    },
    type: {
        type: String,
        enum: ['income', 'expense'],
        required: true
    },
    amount: {
        type: Number,
        required: true,
        min : 0
    },
    category: {
        type: String,
        enum: ['Food', 'Travel', 'Shopping', 'Salary', 'Other'],
        required: true
    },
    description: String,
    date: {
        type: Date,
        required: true,
        index: true
    }
}, {
    timestamps: true
});

transactionSchema.index({ userId: 1, date: -1 });

const transactionModel = mongoose.model("Transaction", transactionSchema);

module.exports = transactionModel;