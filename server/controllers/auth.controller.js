const userModel = require("../models/user.model");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

function setTokenCookie(res, userId) {
    const token = jwt.sign({ id: userId }, process.env.JWT_SECRET, {
        expiresIn: "1d"
    });

    res.cookie("token", token, {
        maxAge: 1000 * 60 * 60 * 24,
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "none"
    });
}

async function registerController(req, res, next) {
    try {
        const { username, email, password } = req.body;

        const isUserAlreadyExist = await userModel.findOne({ email });

        if (isUserAlreadyExist) {
            return res.status(409).json({
                'msg': "User already exists"
            });
        }

        const hash = await bcrypt.hash(password, 10);

        const user = await userModel.create({
            username,
            email,
            password: hash
        });

        setTokenCookie(res, user._id);

        return res.status(201).json({
            "message": "User successfully created",
            "success": true,
            user
        });
    } catch (error) {
        next(error);
    }
}

async function loginController(req, res, next) {
    try {
        const { email, password } = req.body;

        const user = await userModel.findOne({
            email
        });

        if (!user) {
            return res.status(404).json({
                "message": "User not found",
                "success": false
            });
        }

        const isPasswordCorrect = await bcrypt.compare(password, user.password);

        if (!isPasswordCorrect) {
            return res.status(401).json({
                "message": "Wrong credentials",
                "success": false
            });
        }

        setTokenCookie(res, user._id);

        return res.status(200).json({
            "message": "Login successful",
            "success": true,
            user
        });
    } catch (error) {
        next(error);
    }
}

async function logoutController(req, res, next) {
    try {
        res.clearCookie("token", {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: 'none'
        });

        return res.status(200).json({
            "message": "Logout successful",
            "success": true
        });
    } catch (error) {
        next(error);
    }
}

async function getMeController(req, res, next) {
    try {
        const userId = req.user.id;

        const user = await userModel.findById(userId).lean();

        if (!user) {
            return res.status(404).json({
                "message": "User not found",
                success: false
            });
        }

        return res.status(200).json({
            "message": "User retrieved successfully",
            success: true,
            user
        });
    } catch (error) {
        next(error);
    }
}

module.exports = {
    registerController,
    loginController,
    logoutController,
    getMeController
}