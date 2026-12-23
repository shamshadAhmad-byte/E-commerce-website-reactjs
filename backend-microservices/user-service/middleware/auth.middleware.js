const jwt = require("jsonwebtoken");
const userModel = require("../models/user.model");
const { ROLES, AUTH_CONFIG } = require("../config/constants");

const authMiddleware = async (req, res, next) => {
    const token =
        req.headers.token ||
        (req.headers.authorization && req.headers.authorization.startsWith("Bearer ")
            ? req.headers.authorization.split(" ")[1]
            : null);

    if (!token) {
        return res.status(401).json({ success: false, message: "Invalid token", errorCode: AUTH_CONFIG.ERROR_CODES.NO_TOKEN });
    }
    try {
        const decode = jwt.verify(token, process.env.JWT_SECRET);
        req.userId = decode.id;
        if (decode.role) {
            req.userRole = decode.role;
        } else {
            const user = await userModel.findById(decode.id).select("role");
            req.userRole = user ? user.role : ROLES.USER;
        }
        if (!req.body) req.body = {};
        req.body.userId = decode.id;
        next();
    } catch (error) {
        console.log("JWT verification error:", error.message);
        return res.status(401).json({ success: false, message: "Invalid or expired token. Please login again.", errorCode: AUTH_CONFIG.ERROR_CODES.INVALID_TOKEN });
    }
};

module.exports = authMiddleware;
