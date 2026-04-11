const transactionModel = require("../models/transaction.model");
const mongoose = require('mongoose');

async function createController(req, res, next) {
    try {
        const userId = req.user.id;

        const { amount, type, category, description, date } = req.body;

        const transaction = await transactionModel.create({
            amount,
            type,
            category,
            description,
            date,
            userId
        });

        return res.status(201).json({
            message: "Transaction created successfully",
            success: true,
            transaction
        });
    } catch (error) {
        next(error);
    }
}

async function getController(req, res, next) {
    try {

        const userId = req.user.id;

        const page = Math.max(parseInt(req.query.page) || 1, 1);
        const limit = Math.min(parseInt(req.query.limit) || 10, 50);

        const filter = { userId };

        const validTypes = ['income', 'expense'];

        if (req.query.type) {
            if (!validTypes.includes(req.query.type)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid type filter"
                });
            }
            filter.type = req.query.type;
        }

        if (req.query.month) {
            const start = new Date(req.query.month);

            if (isNaN(start.getTime())) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid month format"
                });
            }

            const end = new Date(start);
            end.setMonth(end.getMonth() + 1);

            filter.date = { $gte: start, $lt: end };
        }

        const transactions = await transactionModel.find(filter)
            .sort({ date: -1 })
            .skip((page - 1) * limit)
            .limit(limit);

        const total = await transactionModel.countDocuments(filter);

        return res.json({
            success: true,
            transactions,
            pagination: {
                total,
                page,
                pages: Math.ceil(total / limit)
            }
        });
    } catch (error) {
        next(error);
    }
}

async function updateController(req, res, next) {
    try {
        const id = req.params.id;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid transaction ID"
            });
        }

        const userId = req.user.id;

        const allowedFields = ['amount', 'type', 'category', 'description', 'date'];

        const payload = {};

        allowedFields.forEach(field => {
            if (req.body[field] !== undefined) {
                payload[field] = req.body[field];
            }
        });

        if (Object.keys(payload).length === 0) {
            return res.status(400).json({
                success: false,
                message: "No valid fields to update"
            });
        }

        const transaction = await transactionModel.findOneAndUpdate({
            _id: id,
            userId
        }, payload, {
            returnDocument: "after",
            runValidators: true
        });

        if (!transaction) {
            return res.status(404).json({
                success: false,
                message: "Transaction not found"
            });
        }

        return res.status(200).json({
            message: "Transaction updated successfully",
            success: true,
            transaction
        });
    } catch (error) {
        next(error);
    }
}

async function deleteController(req, res, next) {
    try {
        const id = req.params.id;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid transaction ID"
            });
        }

        const userId = req.user.id;

        const transaction = await transactionModel.findOneAndDelete({
            _id: id,
            userId
        });

        if (!transaction) {
            return res.status(404).json({
                success: false,
                message: "Transaction not found"
            });
        }

        return res.status(200).json({
            message: "Transaction deleted successfully",
            success: true
        });
    } catch (error) {
        next(error);
    }
}

module.exports = {
    createController,
    getController,
    updateController,
    deleteController
}