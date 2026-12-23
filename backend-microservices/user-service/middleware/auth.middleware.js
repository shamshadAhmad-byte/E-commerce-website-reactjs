const jwt = require("jsonwebtoken");
const userModel = require("../models/user.model");

const authMiddleware = async (req, res, next) => {
    const token =
        req.headers.token ||
        (req.headers.authorization && req.headers.authorization.startsWith("Bearer ")
            ? req.headers.authorization.split(" ")[1]
            : null);

    if (!token) {
        return res.status(401).json({ success: false, message: "Invalid token", errorCode: "30001" });
    }
    try {
        const decode = jwt.verify(token, process.env.JWT_SECRET);
        req.userId = decode.id;
        if (decode.role) {
            req.userRole = decode.role;
        } else {
            const user = await userModel.findById(decode.id).select("role");
            req.userRole = user ? user.role : "user";
        }
        if (!req.body) req.body = {};
        req.body.userId = decode.id;
        next();
    } catch (error) {
        console.log("JWT verification error:", error.message);
        return res.status(401).json({ success: false, message: "Invalid or expired token. Please login again.", errorCode: "30002" });
    }
};

module.exports = authMiddleware;
