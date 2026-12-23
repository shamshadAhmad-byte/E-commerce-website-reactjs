const axios = require("axios");
const userServiceUrl = process.env.USER_SERVICE_URL || "http://localhost:8001";
const ALLOWED_ROLES = ["admin", "manager"];

const adminMiddleware = async (req, res, next) => {
    try {
        const token =
            req.headers.token ||
            (req.headers.authorization && req.headers.authorization.startsWith("Bearer ")
                ? req.headers.authorization.split(" ")[1]
                : null);

        if (!token) {
            return res.status(401).json({ success: false, message: "Access denied. No token provided." });
        }

        const response = await axios.get(`${userServiceUrl}/get`, { headers: { token } });
        const user = response.data?.user;

        if (!response.data?.success || !user) {
            return res.status(401).json({ success: false, message: "Access denied. Invalid token." });
        }

        const role = user.role || "user";
        if (!ALLOWED_ROLES.includes(role)) {
            return res.status(403).json({ success: false, message: "Access denied. Admin or Manager role required." });
        }

        req.userId = user._id;
        req.userRole = role;
        next();
    } catch (error) {
        console.log(error.message);
        const status = error.response?.status || 500;
        res.status(status).json({ success: false, message: error.response?.data?.message || "Internal server error" });
    }
};

module.exports = adminMiddleware;
