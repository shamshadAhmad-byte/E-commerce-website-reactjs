const jwt = require("jsonwebtoken");
const { ROLES } = require("../config/constants");

/**
 * Middleware factory to enforce role-based access in product-service.
 * Defaults to allowing "admin" and "seller" roles.
 */
const requireRole = (...allowedRoles) => {
    const roles = allowedRoles.length > 0 ? allowedRoles : ROLES.ADMIN_OR_SELLER;

    return async (req, res, next) => {
        try {
            const token =
                req.headers.token ||
                (req.headers.authorization && req.headers.authorization.startsWith("Bearer ")
                    ? req.headers.authorization.split(" ")[1]
                    : null);

            if (!token) {
                return res.status(401).json({ success: false, message: "Access denied. No token provided." });
            }

            const decode = jwt.verify(token, process.env.JWT_SECRET);

            // Unified JWT check
            if (decode.role) {
                if (!roles.includes(decode.role)) {
                    return res.status(403).json({ success: false, message: "Access denied. Insufficient permissions." });
                }
                req.userId = decode.id;
                req.userRole = decode.role;
                return next();
            }

            // Legacy env-admin token fallback
            if (
                decode.data &&
                process.env.ADMIN_EMAIL &&
                process.env.ADMIN_PASSWORD &&
                decode.data === process.env.ADMIN_EMAIL + process.env.ADMIN_PASSWORD
            ) {
                if (!roles.includes(ROLES.ADMIN)) {
                    return res.status(403).json({ success: false, message: "Access denied. Insufficient permissions." });
                }
                req.userRole = ROLES.ADMIN;
                return next();
            }

            return res.status(403).json({ success: false, message: "Access denied. Invalid token." });
        } catch (error) {
            console.log("Product service auth error:", error.message);
            return res.status(401).json({ success: false, message: "Invalid or expired token." });
        }
    };
};

const adminAuth = requireRole(...ROLES.ADMIN_OR_SELLER);
adminAuth.requireRole = requireRole;

module.exports = adminAuth;
