const userModel = require("../models/user.model");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const validator = require("validator");

const VALID_ROLES = ["user", "seller", "admin"];

const tokenGenerator = (userId, role) => {
    return jwt.sign({ id: userId, role }, process.env.JWT_SECRET, { expiresIn: "7d" });
};

/**
 * Ensures a default admin account exists from environment variables on startup.
 */
const ensureDefaultAdmin = async () => {
    try {
        const adminEmail = process.env.ADMIN_EMAIL;
        const adminPassword = process.env.ADMIN_PASSWORD;
        if (!adminEmail || !adminPassword) return;

        const existingAdmin = await userModel.findOne({ email: adminEmail });
        if (!existingAdmin) {
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash(adminPassword, salt);
            await userModel.create({
                name: "Admin",
                email: adminEmail,
                password: hashedPassword,
                role: "admin",
            });
            console.log("Default admin account seeded:", adminEmail);
        } else if (existingAdmin.role !== "admin") {
            existingAdmin.role = "admin";
            await existingAdmin.save();
            console.log("Existing admin account role synced to admin:", adminEmail);
        }
    } catch (error) {
        console.error("Failed to seed default admin:", error.message);
    }
};

const userRegistration = async (req, res) => {
    const { name, email, password } = req.body;
    try {
        if (!validator.isEmail(email)) {
            return res.json({ success: false, message: "Please enter a valid email" });
        }
        const existUser = await userModel.findOne({ email: email });
        if (existUser) {
            return res.json({ success: false, message: "User already exists" });
        }
        if (password.length < 8) {
            return res.json({ success: false, message: "please enter a strong password" });
        }
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
        const newUser = new userModel({ name, email, password: hashedPassword, role: "user" });
        await newUser.save();
        const token = tokenGenerator(newUser._id, newUser.role);
        res.json({
            success: true,
            token: token,
            user: {
                _id: newUser._id,
                name: newUser.name,
                email: newUser.email,
                role: newUser.role,
            },
        });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Internal server error" });
    }
};

const sellerRegistration = async (req, res) => {
    const { name, email, phone, address, password } = req.body;
    try {
        if (!name || !email || !phone || !address || !password) {
            return res.json({ success: false, message: "All fields (name, email, phone, address, password) are required" });
        }
        if (!validator.isEmail(email)) {
            return res.json({ success: false, message: "Please enter a valid email" });
        }
        if (String(phone).trim().length < 7) {
            return res.json({ success: false, message: "Please enter a valid phone number" });
        }
        const existUser = await userModel.findOne({ email: email });
        if (existUser) {
            return res.json({ success: false, message: "User already exists" });
        }
        if (password.length < 8) {
            return res.json({ success: false, message: "Please enter a strong password (min 8 characters)" });
        }
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
        const newSeller = new userModel({
            name: name.trim(),
            email: email.trim(),
            phone: String(phone).trim(),
            address: address.trim(),
            password: hashedPassword,
            role: "seller",
        });
        await newSeller.save();
        const token = tokenGenerator(newSeller._id, newSeller.role);
        res.json({
            success: true,
            token,
            user: {
                _id: newSeller._id,
                name: newSeller.name,
                email: newSeller.email,
                phone: newSeller.phone,
                address: newSeller.address,
                role: newSeller.role,
            },
        });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Internal server error" });
    }
};

const userLogin = async (req, res) => {
    const { email, password } = req.body;
    try {
        const existUser = await userModel.findOne({ email: email });
        if (!existUser) {
            return res.json({ success: false, message: "User does not exist" });
        }
        const isPasswordMatch = await bcrypt.compare(password, existUser.password);
        if (!isPasswordMatch) {
            return res.json({ success: false, message: "Invalid credentials" });
        }
        const role = existUser.role || "user";
        const token = tokenGenerator(existUser._id, role);
        res.json({
            success: true,
            token: token,
            user: {
                _id: existUser._id,
                name: existUser.name,
                email: existUser.email,
                phone: existUser.phone || "",
                address: existUser.address || "",
                role: role,
            },
        });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Internal server error" });
    }
};

const userUpdate = async (req, res) => {
    try {
        const userId = req.userId;

        if (req.body.name) {
            await userModel.findByIdAndUpdate(userId, { name: req.body.name });
        }
        if (req.body.email) {
            if (!validator.isEmail(req.body.email)) {
                return res.json({ success: false, message: "Please enter a valid email" });
            }
            await userModel.findByIdAndUpdate(userId, { email: req.body.email });
        }
        if (req.body.password) {
            if (req.body.password.length < 8) {
                return res.json({ success: false, message: "please enter a strong password" });
            }
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash(req.body.password, salt);
            await userModel.findByIdAndUpdate(userId, { password: hashedPassword });
        }
        res.json({ success: true, message: "User updated successfully" });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Internal server error" });
    }
};

const userGet = async (req, res) => {
    try {
        const userExist = await userModel.findById(req.userId).select("-password");
        if (!userExist) {
            return res.json({ success: false, message: "user not found" });
        }
        res.json({ success: true, user: userExist });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Internal server error" });
    }
};

const listUsers = async (req, res) => {
    try {
        const users = await userModel.find({}).select("-password").sort({ createdAt: -1 });
        res.json({ success: true, users });
    } catch (error) {
        console.log(error);
        res.status(500).json({ success: false, message: "Internal server error" });
    }
};

const updateUserRole = async (req, res) => {
    try {
        const targetUserId = req.params.id;
        const { role } = req.body;

        if (!VALID_ROLES.includes(role)) {
            return res.status(400).json({ success: false, message: "Invalid role specified" });
        }
        if (targetUserId === String(req.userId) && role !== "admin") {
            return res.status(400).json({ success: false, message: "You cannot demote your own admin account" });
        }

        const updatedUser = await userModel
            .findByIdAndUpdate(targetUserId, { role }, { new: true })
            .select("-password");

        if (!updatedUser) {
            return res.status(404).json({ success: false, message: "User not found" });
        }
        res.json({ success: true, message: "User role updated successfully", user: updatedUser });
    } catch (error) {
        console.log(error);
        res.status(500).json({ success: false, message: "Internal server error" });
    }
};

const deleteUser = async (req, res) => {
    try {
        const targetUserId = req.params.id;
        if (targetUserId === String(req.userId)) {
            return res.status(400).json({ success: false, message: "You cannot delete your own account" });
        }

        const deletedUser = await userModel.findByIdAndDelete(targetUserId);
        if (!deletedUser) {
            return res.status(404).json({ success: false, message: "User not found" });
        }
        res.json({ success: true, message: "User deleted successfully" });
    } catch (error) {
        console.log(error);
        res.status(500).json({ success: false, message: "Internal server error" });
    }
};

module.exports = {
    userRegistration,
    sellerRegistration,
    userLogin,
    userUpdate,
    userGet,
    listUsers,
    updateUserRole,
    deleteUser,
    ensureDefaultAdmin,
};
