const User = require('../models/User');
const Category = require('../models/Category');
const { generateTokenPair, verifyRefreshToken, generateAccessToken } = require('../utils/tokenUtils');
const { DEFAULT_CATEGORIES } = require('../utils/defaultCategories');
const { AppError } = require('../middleware/errorHandler');

/**
 * Register a new user and seed their default categories.
 */
const register = async ({ name, email, password, currency }) => {
  // Check for duplicate email
  const existing = await User.findOne({ email });
  if (existing) throw new AppError('An account with this email already exists.', 409);

  const user = await User.create({ name, email, password, currency: currency || 'USD' });

  // Seed default categories for the new user
  const categoryDocs = DEFAULT_CATEGORIES.map((cat) => ({ ...cat, user: user._id }));
  await Category.insertMany(categoryDocs, { ordered: false });

  const tokens = generateTokenPair(user._id);

  // Persist refresh token hash (store as plaintext here; in high-security apps hash it)
  user.refreshToken = tokens.refreshToken;
  await user.save({ validateBeforeSave: false });

  return { user: user.toPublicJSON(), tokens };
};

/**
 * Login with email and password.
 */
const login = async ({ email, password }) => {
  // Must select password explicitly since it's select: false
  const user = await User.findOne({ email }).select('+password +refreshToken');
  if (!user) throw new AppError('Invalid email or password.', 401);

  const isMatch = await user.comparePassword(password);
  if (!isMatch) throw new AppError('Invalid email or password.', 401);

  const tokens = generateTokenPair(user._id);
  user.refreshToken = tokens.refreshToken;
  await user.save({ validateBeforeSave: false });

  return { user: user.toPublicJSON(), tokens };
};

/**
 * Issue a new access token using a valid refresh token.
 */
const refreshTokens = async (token) => {
  if (!token) throw new AppError('Refresh token required.', 401);

  let decoded;
  try {
    decoded = verifyRefreshToken(token);
  } catch {
    throw new AppError('Invalid or expired refresh token.', 401);
  }

  const user = await User.findById(decoded.id).select('+refreshToken');
  if (!user || user.refreshToken !== token) {
    throw new AppError('Refresh token reuse detected or invalid. Please log in again.', 401);
  }

  // Rotate refresh token (token rotation for security)
  const tokens = generateTokenPair(user._id);
  user.refreshToken = tokens.refreshToken;
  await user.save({ validateBeforeSave: false });

  return tokens;
};

/**
 * Invalidate the user's refresh token (logout).
 */
const logout = async (userId) => {
  await User.findByIdAndUpdate(userId, { refreshToken: null });
};

module.exports = { register, login, refreshTokens, logout };
