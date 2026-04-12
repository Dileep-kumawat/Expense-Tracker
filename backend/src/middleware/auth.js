const User = require('../models/User');
const { verifyAccessToken } = require('../utils/tokenUtils');
const { sendError } = require('../utils/apiResponse');

/**
 * Middleware to protect routes.
 * Verifies Bearer token from Authorization header.
 */
const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return sendError(res, 'Authentication required. Please log in.', 401);
    }

    const token = authHeader.split(' ')[1];

    if (!token) {
      return sendError(res, 'Authentication token missing.', 401);
    }

    // Verify the token
    let decoded;
    try {
      decoded = verifyAccessToken(token);
    } catch (err) {
      if (err.name === 'TokenExpiredError') {
        return sendError(res, 'Session expired. Please refresh your token.', 401);
      }
      return sendError(res, 'Invalid authentication token.', 401);
    }

    // Attach user to request (without password)
    const user = await User.findById(decoded.id).select('-password -refreshToken');
    if (!user) {
      return sendError(res, 'User account no longer exists.', 401);
    }

    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
};

module.exports = { protect };
