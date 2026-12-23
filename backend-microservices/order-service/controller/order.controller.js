const crypto = require("crypto");
const axios = require("axios");
const orderModel = require("../models/order.model");
const { publishToQueue } = require("../service/rabbit");
const {
  formatSseMessage,
  addClient,
  removeClient,
  notifyUser,
} = require("../service/notification");
const Stripe = require("stripe");
const {
  SERVICE_URLS,
  SERVICE_ENDPOINTS,
  SECURITY,
  ROLES,
  PAYMENT_METHODS,
  STRIPE_CONFIG,
} = require("../config/constants");

const canonicalStringify = (value) => {
  if (value === null || typeof value !== "object") {
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return "[" + value.map(canonicalStringify).join(",") + "]";
  }
  const keys = Object.keys(value).sort();
  return (
    "{" +
    keys
      .map((k) => JSON.stringify(k) + ":" + canonicalStringify(value[k]))
      .join(",") +
    "}"
  );
};

const verifyHmacSha256 = (payload, providedSignature) => {
  if (!providedSignature || typeof providedSignature !== "string") {
    console.warn("[HMAC] Missing HMAC-SHA256 signature for order");
    throw new Error("Missing HMAC-SHA256 signature for order");
  }
  const expected = crypto
    .createHmac(SECURITY.HMAC_ALGORITHM, SECURITY.HMAC_SECRET)
    .update(canonicalStringify(payload))
    .digest(SECURITY.HMAC_DIGEST);

  const providedBuf = Buffer.from(providedSignature, SECURITY.HMAC_DIGEST);
  const expectedBuf = Buffer.from(expected, SECURITY.HMAC_DIGEST);

  if (
    providedBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(providedBuf, expectedBuf)
  ) {
    console.warn("[HMAC] Order data tampering detected: invalid signature");
    throw new Error("Order data tampering detected: invalid HMAC-SHA256 signature");
  }
};

const extractToken = (req) =>
  req.headers.token ||
  (req.headers.authorization && req.headers.authorization.startsWith("Bearer ")
    ? req.headers.authorization.split(" ")[1]
    : "");

const clearUserCart = async (token, userId) => {
  try {
    const response = await fetch(`${SERVICE_URLS.USER_SERVICE}${SERVICE_ENDPOINTS.USER.CLEAR_CART}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        token: token || "",
      },
      body: JSON.stringify({ userId }),
    });
    if (!response.ok) {
      console.warn(`[Cart] Clear cart failed with status ${response.status} for userId=${userId}`);
      return {
        success: false,
        status: response.status,
        message: `Failed to clear user cart (status ${response.status})`,
      };
    }
    return { success: true, message: "Cart cleared successfully" };
  } catch (err) {
    console.error(`[Cart] Failed to clear user cart for userId=${userId}:`, err.message);
    return {
      success: false,
      message: err.message || "Failed to clear user cart",
    };
  }
};

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);


const placedOrderCOD = async (req, res) => {
  const { userId, items, address, amount, hmacSignature } = req.body;
  const orderData = {
    userId,
    items,
    address,
    amount,
  };
  try {
    verifyHmacSha256({ items, address, amount }, hmacSignature);
    const newOrder = new orderModel(orderData);
    await newOrder.save();
    console.log(`[COD] Order placed: orderId=${newOrder._id} userId=${userId} amount=${amount}`);
    const cartResult = await clearUserCart(extractToken(req), userId);
    res.status(200).json({
      success: true,
      message: "Order placed successfully",
      orderId: newOrder._id,
      cartCleared: cartResult.success,
      ...(!cartResult.success && {
        warning: cartResult.message,
        ...(cartResult.status && { cartClearStatus: cartResult.status }),
      }),
    });
  } catch (error) {
    console.error("[COD] Order error:", error.message);
    const isTampered =
      error.message.includes("tampering") || error.message.includes("HMAC");
    res.status(isTampered ? 400 : 500).json({
      success: false,
      message: error.message || "Internal server error",
    });
  }
};

const placedOrderStripe = async (req, res) => {
  const payload = req.body.orderData || req.body;
  const { items, address, amount, origin } = payload;
  const hmacSignature = req.body.hmacSignature || payload.hmacSignature;
  const { userId } = req.body;
  const orderData = {
    userId,
    items,
    address,
    amount,
    payment: false,
    paymentMethod: PAYMENT_METHODS.STRIPE,
  };
  try {
    verifyHmacSha256({ items, address, amount }, hmacSignature);
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ success: false, message: "Order items are required" });
    }
    const newOrder = new orderModel(orderData);
    await newOrder.save();

    const line_items = items.map((item) => ({
      price_data: {
        currency: STRIPE_CONFIG.CURRENCY,
        product_data: {
          name: item.name,
        },
        unit_amount: Math.round(Number(item.price) * STRIPE_CONFIG.SUBUNIT_MULTIPLIER),
      },
      quantity: item.quantity,
    }));
    line_items.push({
      price_data: {
        currency: STRIPE_CONFIG.CURRENCY,
        product_data: {
          name: STRIPE_CONFIG.SHIPPING_LABEL,
        },
        unit_amount: STRIPE_CONFIG.DELIVERY_FEE * STRIPE_CONFIG.SUBUNIT_MULTIPLIER,
      },
      quantity: 1,
    });
    const effectiveOrigin = origin || req.headers.origin || SERVICE_URLS.DEFAULT_FRONTEND_ORIGIN;
    const session = await stripe.checkout.sessions.create({
      success_url: `${effectiveOrigin}/verify?success=true&orderId=${newOrder._id}`,
      cancel_url: `${effectiveOrigin}/verify?success=false&orderId=${newOrder._id}`,
      line_items: line_items,
      mode: STRIPE_CONFIG.CHECKOUT_MODE,
      client_reference_id: String(newOrder._id),
      metadata: {
        orderId: String(newOrder._id),
        userId: String(userId),
      },
    });
    await orderModel.findByIdAndUpdate(newOrder._id, { transactionRef: session.id });
    console.log(`[Stripe] Checkout session created: sessionId=${session.id} orderId=${newOrder._id} userId=${userId} amount=${amount}`);
    res.status(200).json({ success: true, session_url: session.url });
  } catch (error) {
    console.error("[Stripe] Order error:", error.message);
    const isTampered =
      error.message.includes("tampering") || error.message.includes("HMAC");
    res.status(isTampered ? 400 : 500).json({
      success: false,
      message: error.message || "Stripe payment initiation failed",
    });
  }
};

const getSellerProductIds = async (token) => {
  try {
    const res = await axios.get(`${SERVICE_URLS.PRODUCT_SERVICE}${SERVICE_ENDPOINTS.PRODUCT.MY_CLOTHES}`, {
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
    if (req.userRole !== ROLES.SELLER) {
      return res.status(200).json({ success: true, orders: list });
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

    res.status(200).json({ success: true, orders: sellerOrders });
  } catch (error) {
    console.log(error.message);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

const userOrder = async (req, res) => {
  const { userId } = req.body;
  try {
    const list = await orderModel.find({ userId });
    res.status(200).json({ success: true, data: list });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
}

const updateStatus = async (req, res) => {
  const { orderId, status } = req.body;
  try {
    if (!orderId) {
      return res.status(400).json({ success: false, message: "Order ID is required" });
    }
    const existingOrder = await orderModel.findById(orderId);
    if (!existingOrder) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }

    if (req.userRole === ROLES.SELLER) {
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
        console.warn(`[Order] Seller access denied: userId=${req.userId} orderId=${orderId}`);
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
    console.log(`[Order] Status updated: orderId=${orderId} status=${status}`);
    res.status(200).json({ success: true, message: "Status updated successfully", order: updated });
  } catch (error) {
    console.error("[Order] updateStatus error:", error);
    res.status(500).json({ success: false, message: error.message || "Server Error" });
  }
};

const verifyOrder = async (req, res) => {
  const { success, orderId, userId } = req.body;
  try {
    if (success === "true" || success === true) {
      await orderModel.findByIdAndUpdate(orderId, { payment: true });
      const cartResult = await clearUserCart(extractToken(req), userId);
      console.log(`[Order] Payment verified: orderId=${orderId} userId=${userId}`);
      return res.status(200).json({
        success: true,
        message: "Payment verified",
        cartCleared: cartResult.success,
        ...(!cartResult.success && {
          warning: cartResult.message,
          ...(cartResult.status && { cartClearStatus: cartResult.status }),
        }),
      });
    } else {
      await orderModel.findByIdAndDelete(orderId);
      console.log(`[Order] Unpaid order deleted after cancellation/failure: orderId=${orderId}`);
      return res.status(400).json({ success: false, message: "Payment cancelled or failed" });
    }
  } catch (error) {
    console.error("[Order] verifyOrder error:", error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};
const extractSellerIds = (items) => {
  if (!Array.isArray(items)) return [];
  const ids = new Set();
  for (const item of items) {
    if (item && item.sellerId) {
      ids.add(String(item.sellerId));
    }
  }
  return Array.from(ids);
};

const notifyPaymentParticipants = ({
  order,
  transactionRef,
  source = "stripe_webhook",
  buyerMessage,
  sellerMessage,
}) => {
  if (!order) return;
  const orderId = String(order._id);
  const buyerId = order.userId ? String(order.userId) : null;
  const sellerIds = extractSellerIds(order.items);
  const timestamp = new Date().toISOString();
  const eventName =
    source === "admin" ? "admin_payment_confirmed" : "payment_completed";

  if (buyerId) {
    notifyUser(buyerId, eventName, {
      type: "PAYMENT_COMPLETED",
      source,
      recipientRole: ROLES.USER,
      orderId,
      transactionRef,
      amount: order.amount,
      message: buyerMessage,
      timestamp,
    });
  }

  for (const sellerId of sellerIds) {
    if (sellerId === buyerId) continue;
    notifyUser(sellerId, eventName, {
      type: "PAYMENT_COMPLETED",
      source,
      recipientRole: ROLES.SELLER,
      orderId,
      transactionRef,
      amount: order.amount,
      message: sellerMessage,
      timestamp,
    });
  }
};

const stripeWebhook = async (req, res) => {
  const sig = req.headers["stripe-signature"];
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!webhookSecret) {
    console.error("STRIPE_WEBHOOK_SECRET is not configured");
    return res.status(500).json({ success: false, message: "Webhook secret not configured" });
  }

  let event;
  try {
    event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
    console.log(`[Stripe Webhook] Event verified: type=${event.type} id=${event.id}`);
  } catch (err) {
    console.error("[Stripe Webhook] Signature verification failed:", err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  try {
    if (
      event.type === STRIPE_CONFIG.WEBHOOK_EVENTS.CHECKOUT_COMPLETED ||
      event.type === STRIPE_CONFIG.WEBHOOK_EVENTS.ASYNC_PAYMENT_SUCCEEDED
    ) {
      const session = event.data.object;
      const orderId = session.metadata?.orderId || session.client_reference_id;

      if (orderId && session.payment_status === STRIPE_CONFIG.PAYMENT_STATUS_PAID) {
        const transactionRef =
          (typeof session.payment_intent === "string" && session.payment_intent) ||
          session.id;

        const updatedOrder = await orderModel.findByIdAndUpdate(
          orderId,
          { payment: true, transactionRef },
          { new: true }
        );
        console.log(`[Stripe Webhook] Payment marked paid: orderId=${orderId} transactionRef=${transactionRef}`);

        if (updatedOrder) {
          notifyPaymentParticipants({
            order: updatedOrder,
            transactionRef,
            source: "stripe_webhook",
            buyerMessage: `Your payment is successfully completed. Transaction Ref: ${transactionRef}`,
            sellerMessage: `Payment completed by buyer for Order #${orderId}. Transaction Ref: ${transactionRef}`,
          });
          console.log(`[Stripe Webhook] Notifications sent to buyer & sellers for orderId=${orderId}`);
        }
      } else {
        console.warn(`[Stripe Webhook] Skipped payment update: orderId=${orderId || "missing"} payment_status=${session.payment_status}`);
      }
    }

    res.status(200).json({ received: true });
  } catch (error) {
    console.error("[Stripe Webhook] Processing error:", error);
    res.status(500).json({ success: false, message: "Webhook processing failed" });
  }
};

const confirmPaymentByAdmin = async (req, res) => {
  if (req.userRole !== ROLES.ADMIN) {
    return res.status(403).json({
      success: false,
      message: "Access denied. Only admins can send payment confirmation.",
    });
  }

  const { orderId, transactionRef: providedRef } = req.body;
  if (!orderId) {
    return res.status(400).json({ success: false, message: "Order ID is required" });
  }

  try {
    const existingOrder = await orderModel.findById(orderId);
    if (!existingOrder) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }

    const transactionRef =
      (typeof providedRef === "string" && providedRef.trim()) ||
      existingOrder.transactionRef ||
      `TXN-${String(orderId).slice(-8).toUpperCase()}-${Date.now().toString(36).toUpperCase()}`;

    const updatedOrder = await orderModel.findByIdAndUpdate(
      orderId,
      {
        payment: true,
        transactionRef,
        paymentConfirmedByAdmin: true,
        paymentConfirmedAt: new Date(),
      },
      { new: true }
    );

    notifyPaymentParticipants({
      order: updatedOrder,
      transactionRef,
      source: "admin",
      buyerMessage: `Admin confirmed: Your payment is successful. Transaction Ref: ${transactionRef}`,
      sellerMessage: `Admin confirmed: Payment is successful for Order #${orderId}. Transaction Ref: ${transactionRef}`,
    });

    console.log(`[Admin] Payment confirmed: orderId=${orderId} transactionRef=${transactionRef}`);
    res.status(200).json({
      success: true,
      message: "Payment confirmed and buyer & sellers notified",
      order: updatedOrder,
    });
  } catch (error) {
    console.error("[Admin] confirmPaymentByAdmin error:", error);
    res.status(500).json({ success: false, message: error.message || "Server Error" });
  }
};

const streamNotifications = async (req, res) => {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Accel-Buffering", "no");
  if (typeof res.flushHeaders === "function") {
    res.flushHeaders();
  }

  const userId = String(req.userId);
  res.write(formatSseMessage("connected", { userId }));
  addClient(userId, res);

  const { orderId } = req.query || {};
  if (orderId) {
    try {
      const order = await orderModel.findOne({ _id: orderId, userId });
      if (order && order.payment === true) {
        res.write(
          formatSseMessage("payment_completed", {
            type: "PAYMENT_COMPLETED",
            source: order.paymentConfirmedByAdmin ? "admin" : "stripe_webhook",
            orderId: String(order._id),
            transactionRef: order.transactionRef || "",
            amount: order.amount,
            message: order.transactionRef
              ? `Your payment is successfully completed. Transaction Ref: ${order.transactionRef}`
              : "Your payment is successfully completed.",
            timestamp: new Date().toISOString(),
          })
        );
      }
    } catch (err) {
      console.warn(`[Notification] Failed checking orderId=${orderId} for userId=${userId}:`, err.message);
    }
  }

  const heartbeat = setInterval(() => {
    res.write(": heartbeat\n\n");
  }, 25000);

  req.on("close", () => {
    clearInterval(heartbeat);
    removeClient(userId, res);
  });
};

module.exports = { placedOrderCOD, placedOrderStripe, listOrder, userOrder, updateStatus, verifyOrder, stripeWebhook, streamNotifications, confirmPaymentByAdmin };