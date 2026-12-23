const PORT = Number(process.env.PORT) || 8003;

const normalizeServiceUrl = (value, fallback) => {
  const raw = (value || fallback || "").trim();
  if (!raw) return fallback;
  return /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
};

const SERVICE_URLS = {
  USER_SERVICE: normalizeServiceUrl(process.env.USER_SERVICE_URL, "http://localhost:8001"),
  PRODUCT_SERVICE: normalizeServiceUrl(process.env.PRODUCT_SERVICE_URL, "http://localhost:8002"),
  DEFAULT_FRONTEND_ORIGIN: normalizeServiceUrl(process.env.FRONTEND_ORIGIN, "http://localhost:5174"),
};

const SERVICE_ENDPOINTS = {
  USER: {
    GET_PROFILE: "/get",
    CLEAR_CART: "/cart/clearcart",
  },
  PRODUCT: {
    MY_CLOTHES: "/clothes/myclothes",
  },
};

const SECURITY = {
  HMAC_SECRET: process.env.HMAC_SECRET || "clotheonl-cod-hmac-secret",
  HMAC_ALGORITHM: "sha256",
  HMAC_DIGEST: "hex",
};

const ROLES = {
  USER: "user",
  SELLER: "seller",
  ADMIN: "admin",
  ADMIN_OR_SELLER: ["admin", "seller"],
};

const ORDER_DEFAULTS = {
  STATUS: "Placed Order",
  PAYMENT_METHOD: "COD",
  PAYMENT_PAID: false,
};

const PAYMENT_METHODS = {
  COD: "COD",
  STRIPE: "stripe",
};

const STRIPE_CONFIG = {
  CURRENCY: "inr",
  DELIVERY_FEE: 50,
  SUBUNIT_MULTIPLIER: 100,
  SHIPPING_LABEL: "shipping",
  CHECKOUT_MODE: "payment",
  PAYMENT_STATUS_PAID: "paid",
  WEBHOOK_EVENTS: {
    CHECKOUT_COMPLETED: "checkout.session.completed",
    ASYNC_PAYMENT_SUCCEEDED: "checkout.session.async_payment_succeeded",
  },
};

const RABBITMQ_CONFIG = {
  RECONNECT_DELAY_MS: 5000,
};

module.exports = {
  PORT,
  SERVICE_URLS,
  SERVICE_ENDPOINTS,
  SECURITY,
  ROLES,
  ORDER_DEFAULTS,
  PAYMENT_METHODS,
  STRIPE_CONFIG,
  RABBITMQ_CONFIG,
};
