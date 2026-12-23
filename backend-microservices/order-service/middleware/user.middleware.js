const axios = require("axios");
const { SERVICE_URLS, SERVICE_ENDPOINTS, ROLES } = require("../config/constants");

const userMiddleware = async (req, res, next) => {
    try {
        const token =
            req.headers.token ||
            (req.headers.authorization && req.headers.authorization.startsWith("Bearer ")
                ? req.headers.authorization.split(" ")[1]
                : null);

        if (!token) {
            return res.status(401).json({ success: false, message: "Unauthorized: No token provided" });
        }
        const response = await axios.get(`${SERVICE_URLS.USER_SERVICE}${SERVICE_ENDPOINTS.USER.GET_PROFILE}`, { headers: { token } });
        if (response.data.success && response.data.user) {
            req.userId = response.data.user._id;
            req.userRole = response.data.user.role || ROLES.USER;
            if (!req.body) req.body = {};
            req.body.userId = response.data.user._id;
            next();
        } else {
            return res.status(401).json({ success: false, message: "Unauthorized: Invalid token" });
        }
    } catch (error) {
        console.log(error.message);
        const status = error.response?.status || 500;
        res.status(status).json({ success: false, message: error.response?.data?.message || "Internal server error" });
    }
};

module.exports = userMiddleware;
