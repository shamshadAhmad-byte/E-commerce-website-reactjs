# E-Commerce Microservices Application

## Live Deployments

- **Customer Storefront (Frontend):** https://ecommerce-frontend-fms6.onrender.com
- **Admin Dashboard:** https://ecommerce-admin-oyr8.onrender.com

> **Note:** Backend services and static sites are hosted on Render's free tier, so initial requests after inactivity may take a few seconds to wake up.

---

## Project Overview

A full-stack e-commerce platform built with a **microservices architecture**, featuring a React customer storefront, a React admin/seller dashboard, an Express API Gateway, and independent Node.js backend services for users, products, and orders.

### Key Goals

- **Scalability & Loose Coupling:** Independent services with clear domain boundaries.
- **Event-Driven & REST Communication:** Inter-service communication via REST APIs and RabbitMQ (`amqplib`).
- **Independent Deployment:** Configured for multi-service deployment on Render via [`render.yaml`](./render.yaml).

---

## Architecture

```text
  Storefront (React)          Admin Dashboard (React)
          \                             /
           \                           /
            v                         v
            +-------------------------+
            |       API Gateway       |  (/api/user, /api/product, /api/order, /images, /health)
            +-------------------------+
             /           |           \
            v            v            v
    +--------------+ +---------------+ +---------------+
    | User Service | |Product Service| | Order Service |
    +--------------+ +---------------+ +---------------+
            |            |                   |
            +------------+-------------------+
                         |
         MongoDB  |  RabbitMQ  |  Cloudinary  |  Stripe
```

---

## Services & Applications

### 1. Customer Storefront (`frontend/`)
- **Features:**
  - User registration, login, and profile management (`/myprofile`)
  - Product catalog browsing, search, filtering, and product detail pages (`/collection`, `/product/:productId`)
  - Virtual clothe-warping preview (`/clothe-warping`)
  - Shopping cart management (`/cart`)
  - Checkout, order placement, Stripe payment verification, and order tracking (`/placeorder`, `/verify`, `/order`)
- **Tech Stack:** React 18, React Router v7, Tailwind CSS, Axios, Lucide React, React Toastify, Vite

### 2. Admin Dashboard (`admin/`)
- **Features:**
  - Role-protected access (`admin` / `seller` roles)
  - Add, list, and manage products
  - Order management and status updates
  - Real-time payment completion notifications via Server-Sent Events (SSE)
  - User management and admin profile
- **Tech Stack:** React 18, React Router v7, Tailwind CSS, Axios, React Toastify, Vite

### 3. API Gateway (`backend-microservices/api-gateway/`)
- **Responsibilities:**
  - Single entry point routing `/api/user`, `/api/product`, `/api/order`, and `/images` to downstream services
  - Dedicated SSE proxy for `/api/order/notifications`
  - CORS, security headers (`helmet`), rate limiting support, and `/health` check
- **Default Port:** `8000` (configurable via `PORT`)

### 4. User Service (`backend-microservices/user-service/`)
- **Responsibilities:**
  - User registration and authentication with `bcrypt` password hashing and `jsonwebtoken` (JWT)
  - Role-based access control (`user`, `admin`, `seller`)
  - User profile and address management
  - RabbitMQ integration (`amqplib`)
- **Tech Stack:** Node.js, Express 5, MongoDB (Mongoose), JWT, RabbitMQ

### 5. Product Service (`backend-microservices/product-service/`)
- **Responsibilities:**
  - Product catalog CRUD, categories, and stock management
  - Image upload handling with `multer` and `cloudinary` (plus static `/uploads` serving)
  - RabbitMQ integration (`amqplib`)
- **Tech Stack:** Node.js, Express 5, MongoDB (Mongoose), Cloudinary, Multer, RabbitMQ

### 6. Order Service (`backend-microservices/order-service/`)
- **Responsibilities:**
  - Order creation, user/admin order listing, and order status tracking
  - Stripe checkout and webhook handling (`stripe`)
  - Real-time payment notification streaming (SSE)
  - Inter-service communication with User and Product services via REST (`axios`) and RabbitMQ (`amqplib`)
- **Tech Stack:** Node.js, Express 5, MongoDB (Mongoose), Stripe, Axios, RabbitMQ

---

## Project Structure

```text
E-commerce-website-reactjs/
├── frontend/                     # Customer storefront (React + Vite)
├── admin/                        # Admin & seller dashboard (React + Vite)
├── backend-microservices/
│   ├── api-gateway/              # Express HTTP & SSE reverse proxy
│   ├── user-service/             # Auth, users & profiles microservice
│   ├── product-service/          # Catalog, inventory & Cloudinary uploads
│   └── order-service/            # Orders, Stripe payments & SSE notifications
├── render.yaml                   # Render Blueprint for all 6 services
└── README.md
```

---

## Local Development Setup

### Prerequisites
- Node.js (v18+ recommended) and `npm`
- MongoDB connection URI
- RabbitMQ instance (e.g. CloudAMQP or local RabbitMQ)
- Cloudinary account (for product images)
- Stripe account (for payment processing)

### 1. Clone the repository
```bash
git clone <your-repo-url>
cd E-commerce-website-reactjs
```

### 2. Configure environment variables
Create `.env` files in each service directory as needed:

- **`backend-microservices/user-service/.env`**
  `MONGODB`, `RABBITMQ_URL`, `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `PORT`
- **`backend-microservices/product-service/.env`**
  `MONGODB`, `RABBITMQ_URL`, `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `PORT`
- **`backend-microservices/order-service/.env`**
  `MONGODB`, `RABBITMQ_URL`, `JWT_SECRET`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `HMAC_SECRET`, `USER_SERVICE_URL`, `PRODUCT_SERVICE_URL`, `FRONTEND_ORIGIN`, `PORT`
- **`backend-microservices/api-gateway/.env`**
  `USER_SERVICE_URL`, `PRODUCT_SERVICE_URL`, `ORDER_SERVICE_URL`, `PORT`
- **`frontend/.env`**
  `VITE_API_URL`, `VITE_PRODUCT_URL`, `VITE_HMAC_SECRET`
- **`admin/.env`**
  `VITE_API_URL`, `VITE_PRODUCT_URL`

### 3. Install dependencies & run services
Run `npm install` and `npm run dev` in each folder (`user-service`, `product-service`, `order-service`, `api-gateway`, `frontend`, and `admin`):

```bash
# Example for each backend service
cd backend-microservices/api-gateway
npm install
npm run dev

# Example for frontend / admin
cd frontend
npm install
npm run dev
```

---

## Deployment

This repository includes a [`render.yaml`](./render.yaml) Blueprint defining all six Render services:
- `ecommerce-user-service`
- `ecommerce-product-service`
- `ecommerce-order-service`
- `ecommerce-api-gateway`
- `ecommerce-frontend`
- `ecommerce-admin`
