const jwt = require("jsonwebtoken");

async function authMiddleware(req, res, next) {
    const token = req.cookies['token'];

    if (!token) {
        return res.status(401).json({
            "message": "Unauthorized",
            "success": false
        });
    }

    let decoded = null;
    try {
        decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
        return res.status(401).json({
            "message": "Token Error - UnAuthorized",
            "success": false
        });
    }

    if (!decoded || !decoded.id) {
        return res.status(401).json({ success: false, message: "Invalid token payload" });
    }

    req.user = decoded;

    next();
}

module.exports = authMiddleware;