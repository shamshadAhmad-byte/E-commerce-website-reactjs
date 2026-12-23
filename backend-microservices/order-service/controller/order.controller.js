const axios = require("axios");
const orderModel = require("../models/order.model");
const { publishToQueue } = require("../service/rabbit");
const Stripe = require("stripe");

const userServiceUrl = process.env.USER_SERVICE_URL || "http://localhost:8001";
const productServiceUrl = process.env.PRODUCT_SERVICE_URL || "http://localhost:8002";

const extractToken = (req) =>
  req.headers.token ||
  (req.headers.authorization && req.headers.authorization.startsWith("Bearer ")
    ? req.headers.authorization.split(" ")[1]
    : "");

const clearUserCart = async (token, userId) => {
  try {
    const response = await fetch(`${userServiceUrl}/cart/clearcart`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        token: token || "",
      },
      body: JSON.stringify({ userId }),
    });
    if (!response.ok) {
      console.warn("Clear cart returned status:", response.status);
    }
  } catch (err) {
    console.error("Failed to clear user cart:", err.message);
  }
};

const currency = "inr";
const delivery_Fee = 50;
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);


const placedOrderCOD = async (req, res) => {
  const { userId, items, address, amount } = req.body;
  const orderData = {
    userId,
    items,
    address,
    amount,
  };
  try {
    const newOrder = new orderModel(orderData);
    await newOrder.save();
    await clearUserCart(extractToken(req), userId);
    res.json({ success: true, message: "Order placed successfully", orderId: newOrder._id });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: error.message || "Internal server error" });
  }
};

const placedOrderStripe = async (req, res) => {
  const payload = req.body.orderData || req.body;
  const { items, address, amount, origin } = payload;
  const { userId } = req.body;
  const orderData = {
    userId,
    items,
    address,
    amount,
    payment: false,
    paymentMethod: "stripe",
  };
  try {
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ success: false, message: "Order items are required" });
    }
    const newOrder = new orderModel(orderData);
    await newOrder.save();

    const line_items = items.map((item) => ({
      price_data: {
        currency: currency,
        product_data: {
          name: item.name,
        },
        unit_amount: Math.round(Number(item.price) * 100),
      },
      quantity: item.quantity,
    }));
    line_items.push({
      price_data: {
        currency: currency,
        product_data: {
          name: "shipping",
        },
        unit_amount: delivery_Fee * 100,
      },
      quantity: 1,
    });
    const effectiveOrigin = origin || req.headers.origin || "http://localhost:5174";
    const session = await stripe.checkout.sessions.create({
      success_url: `${effectiveOrigin}/verify?success=true&orderId=${newOrder._id}`,
      cancel_url: `${effectiveOrigin}/verify?success=false&orderId=${newOrder._id}`,
      line_items: line_items,
      mode: "payment",
    });
    res.json({ success: true, session_url: session.url });
  } catch (error) {
    console.log("Stripe order error:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Stripe payment initiation failed",
    });
  }
};

const getSellerProductIds = async (token) => {
  try {
    const res = await axios.get(`${productServiceUrl}/clothes/myclothes`, {
      headers: { token },
    });
    if (res.data?.success && Array.isArray(res.data.clothe)) {
      return new Set(res.data.clothe.map((p) => String(p._id)));
    }
  } catch (err) {
    console.error("Failed to fetch seller products for order filtering:", err.message);
  }
  return new Set();
};

const listOrder = async (req, res) => {
  try {
    const list = await orderModel.find({});
    if (req.userRole !== "seller") {
      return res.json({ success: true, orders: list });
    }

    const token =
      req.headers.token ||
      (req.headers.authorization && req.headers.authorization.startsWith("Bearer ")
        ? req.headers.authorization.split(" ")[1]
        : "");
    const sellerProductIds = await getSellerProductIds(token);

    const sellerOrders = [];
    for (const order of list) {
      const items = Array.isArray(order.items) ? order.items : [];
      const matchingItems = items.filter(
        (item) =>
          sellerProductIds.has(String(item._id)) ||
          (item.sellerId && String(item.sellerId) === String(req.userId))
      );
      if (matchingItems.length > 0) {
        const orderObj = order.toObject();
        orderObj.items = matchingItems;
        sellerOrders.push(orderObj);
      }
    }

    res.json({ success: true, orders: sellerOrders });
  } catch (error) {
    console.log(error.message);
    res.json({ success: false, message: "Server Error" });
  }
};

const userOrder = async (req, res) => {
  const { userId } = req.body;
  try {
    const list = await orderModel.find({ userId });
    res.json({ success: true, data: list });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Server Error" });
  }
}

const updateStatus = async (req, res) => {
  const { orderId, status } = req.body;
  try {
    if (!orderId) {
      return res.json({ success: false, message: "Order ID is required" });
    }
    const existingOrder = await orderModel.findById(orderId);
    if (!existingOrder) {
      return res.json({ success: false, message: "Order not found" });
    }

    if (req.userRole === "seller") {
      const token =
        req.headers.token ||
        (req.headers.authorization && req.headers.authorization.startsWith("Bearer ")
          ? req.headers.authorization.split(" ")[1]
          : "");
      const sellerProductIds = await getSellerProductIds(token);
      const hasSellerItem = (existingOrder.items || []).some(
        (item) =>
          sellerProductIds.has(String(item._id)) ||
          (item.sellerId && String(item.sellerId) === String(req.userId))
      );
      if (!hasSellerItem) {
        return res.status(403).json({
          success: false,
          message: "Access denied. You can only update orders containing your products.",
        });
      }
    }

    const updated = await orderModel.findByIdAndUpdate(
      orderId,
      { status: status },
      { new: true }
    );
    res.json({ success: true, message: "Status updated successfully", order: updated });
  } catch (error) {
    console.log("updateStatus error:", error);
    res.json({ success: false, message: error.message || "Server Error" });
  }
};

const verifyOrder = async (req, res) => {
  const { success, orderId, userId } = req.body;
  try {
    if (success === "true" || success === true) {
      await orderModel.findByIdAndUpdate(orderId, { payment: true });
      await clearUserCart(extractToken(req), userId);
      return res.json({ success: true, message: "Payment verified" });
    } else {
      await orderModel.findByIdAndDelete(orderId);
      return res.json({ success: false, message: "Payment cancelled or failed" });
    }
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};
module.exports = { placedOrderCOD, placedOrderStripe, listOrder, userOrder, updateStatus, verifyOrder };