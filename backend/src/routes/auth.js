const express = require('express');
const router = express.Router();
const { authLimiter } = require('../middleware/rateLimiter');
const { protect } = require('../middleware/auth');
const {
  registerValidator,
  loginValidator,
} = require('../middleware/validate');
const {
  register,
  login,
  refreshToken,
  logout,
  getMe,
} = require('../controllers/authController');

// Public routes — apply strict rate limiting
router.post('/register', authLimiter, registerValidator, register);
router.post('/login', authLimiter, loginValidator, login);
router.post('/refresh-token', authLimiter, refreshToken);

// Protected routes
router.post('/logout', protect, logout);
router.get('/me', protect, getMe);

module.exports = router;
