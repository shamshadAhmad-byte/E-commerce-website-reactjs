const jwt = require("jsonwebtoken");
const { ROLES, JWT_CONFIG } = require("../config/constants");

const tokenGenerator = (id, role) => {
    return jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: JWT_CONFIG.EXPIRES_IN });
};

const admin = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (email === process.env.ADMIN_EMAIL && password === process.env.ADMIN_PASSWORD) {
            const token = tokenGenerator(JWT_CONFIG.ENV_ADMIN_ID, ROLES.ADMIN);
            res.json({ success: true, token, user: { name: JWT_CONFIG.ENV_ADMIN_NAME, email, role: ROLES.ADMIN } });
        } else {
            return res.json({
                success: false,
                message: "Invalid credentials",
            });
        }
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Server Error" });
    }
};

const adminAuth = async (req, res) => {
    res.json({ success: true, message: "Authenticated", role: req.userRole });
};

module.exports = { admin, adminAuth };
