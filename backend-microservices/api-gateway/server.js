const express = require('express');
const http = require('http');
const https = require('https');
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

const normalizeServiceUrl = (value, fallback) => {
  const raw = (value || fallback || "").trim();
  if (!raw) return fallback;
  return /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
};

const USER_SERVICE_URL = normalizeServiceUrl(process.env.USER_SERVICE_URL, "http://localhost:8001");
const PRODUCT_SERVICE_URL = normalizeServiceUrl(process.env.PRODUCT_SERVICE_URL, "http://localhost:8002");
const ORDER_SERVICE_URL = normalizeServiceUrl(process.env.ORDER_SERVICE_URL, "http://localhost:8003");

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

app.get('/api/order/notifications', (req, res) => {
  const targetUrl = new URL(
    req.originalUrl.replace(/^\/api\/order/, '') || '/notifications',
    ORDER_SERVICE_URL
  );
  const client = targetUrl.protocol === 'https:' ? https : http;
  const headers = {};
  if (req.headers.token) headers.token = req.headers.token;
  if (req.headers.authorization) headers.authorization = req.headers.authorization;

  const proxyReq = client.request(
    targetUrl,
    {
      method: 'GET',
      headers,
    },
    (proxyRes) => {
      res.writeHead(proxyRes.statusCode || 200, {
        ...proxyRes.headers,
        'cache-control': 'no-cache, no-transform',
        'x-accel-buffering': 'no',
      });
      proxyRes.pipe(res);
    }
  );

  proxyReq.on('error', (err) => {
    console.error('[API Gateway] SSE proxy error:', err.message);
    if (!res.headersSent) {
      res.status(502).json({ success: false, message: 'Notification stream unavailable' });
    } else {
      res.end();
    }
  });

  req.on('close', () => {
    proxyReq.destroy();
  });

  proxyReq.end();
});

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
