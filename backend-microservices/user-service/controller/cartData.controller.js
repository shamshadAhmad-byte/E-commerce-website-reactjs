const mongoose = require("mongoose");
const userModel = require("../models/user.model");
const { subscribeToQueue } = require("../service/rabbit");

const addCart = async (req, res) => {
    const { itemId, size, userId } = req.body;
    try {
        if (!userId || !itemId || !size) {
            return res.status(400).json({ success: false, message: "userId, itemId and size are required"});
        }
        if(!mongoose.Types.ObjectId.isValid(userId) || !mongoose.Types.ObjectId.isValid(itemId)) {
            return res.status(400).json({ success: false, message: "Invalid userId or itemId"});
        }
        const userData = await userModel.findById(userId);
        if (!userData) {
            return res.status(404).json({ success: false, message: "user not found"});
        }
        const cartData = await userData.cartData;
        if (cartData[itemId]) {
            if (cartData[itemId][size]) {
                cartData[itemId][size] += 1;
            } else {
                cartData[itemId][size] = 1;
            }
        } else {
            cartData[itemId] = {};
            cartData[itemId][size] = 1;
        }
        await userModel.findByIdAndUpdate(userId, { cartData: cartData });
        res.json({ success: true, message: "item added to cart" });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ success: false, message: "Internal server error"});
    }
}
const getCart = async (req, res) => {
    const { userId } = req.body;
    try {
        const userData = await userModel.findById(userId);
        if (!userData) {
            return res.status(404).json({ success: false, message: "user not found" });
        }
        const cartData = await userData.cartData;
        res.json({ success: true, cartData: cartData });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ success: false, message: "internal server error"});
    }
}
const updateCart = async (req, res) => {
    try {
        const { userId, itemId, size, quantity } = req.body;
        if (!userId || !itemId || !size || quantity === undefined) {
            return res.status(400).json({ success: false, message: "userId, itemId, size and quantity are required"});
        }
        if(!mongoose.Types.ObjectId.isValid(userId) || !mongoose.Types.ObjectId.isValid(itemId)) {
            return res.status(400).json({ success: false, message: "Invalid userId or itemId"});
        }
        const userData = await userModel.findById(userId);
        const cartData = await userData.cartData;
        if (cartData[itemId]) {
            if (cartData[itemId][size] > 0) {
                cartData[itemId][size] = quantity;
            }
        }
        await userModel.findByIdAndUpdate(userId, { cartData: cartData });
        res.json({ success: true, message: "cart updated successfully" });
    } catch (error) {
        console.log(error);
        res.status(500).json({ success: false, message: "Internal server error" });
    }

}
const deleteCart = async (req, res) => {
    try {
        const { userId, itemId, size } = req.body;
        if (!userId || !itemId || !size) {
            return res.status(400).json({
                success: false,
                message: "userId, itemId and size are required",
            });
        }
        if(!mongoose.Types.ObjectId.isValid(userId) || !mongoose.Types.ObjectId.isValid(itemId)) {
            return res.status(400).json({ success: false, message: "Invalid userId or itemId" });
        }
        const userData = await userModel.findById(userId);
        const cartData = await userData.cartData || {};
        if (Object.keys(cartData[itemId]).length > 1) {
            delete cartData[itemId][size];
        }
        else if (Object.keys(cartData[itemId]).length == 1) {
            delete cartData[itemId];
        }
        await userModel.findByIdAndUpdate(userId, { cartData: cartData });
        res.json({ success: true, message: "item deleted from cart" });
    } catch (error) {
        console.log(error);
        res.status(500).json({ success: false, message: "Internal server error" });
    }
}


const clearCart = async (req, res) => {
    const { userId } = req.body;
    if (!mongoose.Types.ObjectId.isValid(userId)) {
        console.log("Invalid userId:", userId);
        return res.status(400).json({ success: false, message: "Invalid userId"});
    }
    try {
        await userModel.findByIdAndUpdate(userId, { cartData: {} });
        res.json({ success: true, message: "cart cleared successfully" });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ success: false, message: "Internal server error"});
    }
}

module.exports = { addCart, getCart, updateCart, deleteCart, clearCart };