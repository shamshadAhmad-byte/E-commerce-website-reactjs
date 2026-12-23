const PORT = Number(process.env.PORT) || 8001;

const ROLES = {
  USER: "user",
  SELLER: "seller",
  ADMIN: "admin",
  VALID_ROLES: ["user", "seller", "admin"],
  ASSIGNABLE_ROLES: ["user", "seller"],
};

const AUTH_CONFIG = {
  JWT_EXPIRES_IN: "7d",
  BCRYPT_SALT_ROUNDS: 10,
  MIN_PASSWORD_LENGTH: 8,
  MIN_PHONE_LENGTH: 7,
  DEFAULT_ADMIN_NAME: "Admin",
  ERROR_CODES: {
    NO_TOKEN: "30001",
    INVALID_TOKEN: "30002",
  },
};

const RABBITMQ_CONFIG = {
  RECONNECT_DELAY_MS: 5000,
};

module.exports = {
  PORT,
  ROLES,
  AUTH_CONFIG,
  RABBITMQ_CONFIG,
};
