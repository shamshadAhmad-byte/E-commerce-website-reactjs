const express = require('express');
const proxy = require('express-http-proxy');
const cors = require('cors');
const helmet = require('helmet');
const app = express();

app.use(cors({
  origin: true,
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "token"]
}));
app.use(helmet());

const USER_SERVICE_URL = process.env.USER_SERVICE_URL || "http://localhost:8001";
const PRODUCT_SERVICE_URL = process.env.PRODUCT_SERVICE_URL || "http://localhost:8002";
const ORDER_SERVICE_URL = process.env.ORDER_SERVICE_URL || "http://localhost:8003";

app.use('/api/user', proxy(USER_SERVICE_URL, {
  proxyReqPathResolver: (req) => {
    const resolvedPath = req.originalUrl.replace(/^\/api\/user/, "") || "/";
    return resolvedPath;
  }
}));

app.use('/api/product', proxy(PRODUCT_SERVICE_URL, {
  proxyReqPathResolver: (req) => {
    const resolvedPath = req.originalUrl.replace(/^\/api\/product/, "") || "/";
    return resolvedPath;
  }
}));

app.use('/api/order', proxy(ORDER_SERVICE_URL, {
  proxyReqPathResolver: (req) => {
    const resolvedPath = req.originalUrl.replace(/^\/api\/order/, "") || "/";
    return resolvedPath;
  }
}));

app.use('/images', proxy(PRODUCT_SERVICE_URL, {
  proxyReqPathResolver: (req) => {
    return req.originalUrl;
  }
}));

app.get('/health', (req, res) => {
  res.json({ status: "API Gateway active and healthy" });
});

const PORT = process.env.PORT || 8000;
app.listen(PORT, () => {
  console.log(`API Gateway is running on port ${PORT}`);
});
