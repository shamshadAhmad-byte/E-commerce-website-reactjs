const PORT = Number(process.env.PORT) || 8002;

const STATIC_UPLOADS_DIR = "uploads";

const ROLES = {
  ADMIN: "admin",
  SELLER: "seller",
  ADMIN_OR_SELLER: ["admin", "seller"],
};

const JWT_CONFIG = {
  EXPIRES_IN: "7d",
  ENV_ADMIN_ID: "env-admin",
  ENV_ADMIN_NAME: "Admin",
};

const PRODUCT_CONFIG = {
  UPDATABLE_FIELDS: ["name", "description", "price", "category", "subCategory", "bestSeller"],
  IMAGE_FIELD_NAME: "image",
  MAX_IMAGE_UPLOAD_COUNT: 5,
  MAX_FILE_SIZE_BYTES: 1024 * 1024 * 10, // 10 MB
  ALLOWED_IMAGE_MIME_PREFIX: "image",
};

const RABBITMQ_CONFIG = {
  RECONNECT_DELAY_MS: 5000,
};

module.exports = {
  PORT,
  STATIC_UPLOADS_DIR,
  ROLES,
  JWT_CONFIG,
  PRODUCT_CONFIG,
  RABBITMQ_CONFIG,
};
