const jwt = require("jsonwebtoken");

const tokenGenerator = (id, role) => {
    return jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: "7d" });
};

const admin = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (email === process.env.ADMIN_EMAIL && password === process.env.ADMIN_PASSWORD) {
            const token = tokenGenerator("env-admin", "admin");
            res.json({ success: true, token, user: { name: "Admin", email, role: "admin" } });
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
