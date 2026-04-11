const express = require("express");
const { registerController, loginController, logoutController, getMeController } = require("../controllers/auth.controller");
const authMiddleware = require("../middlewares/auth.middleware");
const { validate } = require("../middlewares/validate.middleware");
const { registerValidation, loginValidation } = require("../validators/auth.validator");

const authRouter = express.Router();

/**
 * @route   POST /register
 * @desc    Create a new user account
 * @access  Public
 * @body    { username: string, email: string, password: string }
 */
authRouter.post('/register', registerValidation, validate, registerController);

/**
 * @route   POST /login
 * @desc    Authenticate user and issue token (cookie/JWT)
 * @access  Public
 * @body    { email: string, password: string }
 */
authRouter.post('/login', loginValidation, validate, loginController);

/**
 * @route   GET /logout
 * @desc    Clear authentication token (logout user)
 * @access  Private (user must be logged in)
 */
authRouter.get('/logout', authMiddleware, logoutController);

/**
 * @route   GET /get-me
 * @desc    Get currently logged-in user's details
 * @access  Private (requires valid authentication)
 */
authRouter.get('/get-me', authMiddleware, getMeController);

module.exports = authRouter;