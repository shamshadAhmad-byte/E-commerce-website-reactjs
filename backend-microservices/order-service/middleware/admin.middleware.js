const axios = require("axios");
const { SERVICE_URLS, SERVICE_ENDPOINTS, ROLES } = require("../config/constants");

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

        const response = await axios.get(`${SERVICE_URLS.USER_SERVICE}${SERVICE_ENDPOINTS.USER.GET_PROFILE}`, { headers: { token } });
        const user = response.data?.user;

        if (!response.data?.success || !user) {
            return res.status(401).json({ success: false, message: "Access denied. Invalid token." });
        }

        const role = user.role || ROLES.USER;
        if (!ROLES.ADMIN_OR_SELLER.includes(role)) {
            return res.status(403).json({ success: false, message: "Access denied. Admin or Seller role required." });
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
