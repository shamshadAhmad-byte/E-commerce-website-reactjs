const jwt = require("jsonwebtoken");

/**
 * Middleware factory to enforce role-based access in product-service.
 * Defaults to allowing "admin" and "manager" roles.
 */
const requireRole = (...allowedRoles) => {
    const roles = allowedRoles.length > 0 ? allowedRoles : ["admin", "manager"];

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
                if (!roles.includes("admin")) {
                    return res.status(403).json({ success: false, message: "Access denied. Insufficient permissions." });
                }
                req.userRole = "admin";
                return next();
            }

            return res.status(403).json({ success: false, message: "Access denied. Invalid token." });
        } catch (error) {
            console.log("Product service auth error:", error.message);
            return res.status(401).json({ success: false, message: "Invalid or expired token." });
        }
    };
};

const adminAuth = requireRole("admin", "manager");
adminAuth.requireRole = requireRole;

module.exports = adminAuth;
