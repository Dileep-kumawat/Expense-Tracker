const User = require('../models/User');
const { sendSuccess, sendError } = require('../utils/apiResponse');
const { AppError } = require('../middleware/errorHandler');

const getProfile = async (req, res) => {
  return sendSuccess(res, { user: req.user.toPublicJSON() });
};

const updateProfile = async (req, res, next) => {
  try {
    const { name, currency, monthlyBudget } = req.body;
    const updates = {};
    if (name !== undefined) updates.name = name;
    if (currency !== undefined) updates.currency = currency;
    if (monthlyBudget !== undefined) updates.monthlyBudget = monthlyBudget;

    const user = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true,
      runValidators: true,
    });
    return sendSuccess(res, { user: user.toPublicJSON() }, 'Profile updated.');
  } catch (err) { next(err); }
};

const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id).select('+password');

    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) throw new AppError('Current password is incorrect.', 400);

    user.password = newPassword;
    await user.save();

    return sendSuccess(res, null, 'Password changed successfully.');
  } catch (err) { next(err); }
};

const deleteAccount = async (req, res, next) => {
  try {
    const Transaction = require('../models/Transaction');
    const Category = require('../models/Category');

    // Cascade delete all user data
    await Promise.all([
      Transaction.deleteMany({ user: req.user._id }),
      Category.deleteMany({ user: req.user._id }),
      User.findByIdAndDelete(req.user._id),
    ]);

    return sendSuccess(res, null, 'Account and all data deleted.');
  } catch (err) { next(err); }
};

module.exports = { getProfile, updateProfile, changePassword, deleteAccount };
