# E-Commerce Backend — Setup & Fixes Log

## Database Configuration

### PostgreSQL
- **Databases created** (5 total):
  - `ecommerce_products` — Product Service
  - `ecommerce_cart` — Cart Service
  - `ecommerce_orders` — Order Service
  - `ecommerce_payments` — Payment Service
  - `ecommerce_inventory` — Inventory Service
- **Credential fix** in `.env`: Changed all PostgreSQL URLs from `postgres:password` → `postgres:admin`

### MongoDB
- Already running on port 27017
- Databases auto-created by Mongoose on first write:
  - `ecommerce_users` — User Service
  - `ecommerce_notifications` — Notification Service

---

## Seed Data

| Service | What was seeded |
|---------|----------------|
| User Service | 2 users — `admin@example.com / admin123`, `customer@example.com / customer123` |
| Product Service | 5 categories (Electronics, Phones, Laptops, Clothing, Books), 10 products |
| Inventory Service | 10 inventory records **matching real product UUIDs** from Product Service |

---

## Bugs Fixed

### 1. Typo in user-service error middleware
**File:** `user-service/src/middlewares/error.middleware.js` (line 31)
```diff
- export const b   notFound = (req, res, _next) => {
+ export const notFound = (req, res, _next) => {
```
**Impact:** Syntax error prevented User Service from starting.

---

### 2. dotenv.config() path was wrong in all 8 services
**Files:** All `src/config/index.js` in every service
```diff
- dotenv.config({ path: "../../.env" });
+ dotenv.config({ path: "../.env" });
```
**Why:** Services run from their own directory (e.g. `cd product-service && node src/app.js`), so the `.env` file is at `../.env` relative to CWD, not `../../.env`.

**Impact:** Without this fix, every service fell back to hardcoded default values (wrong PostgreSQL password).

---

### 3. Wrong import paths in 4 services
**Files:**
- `cart-service/src/modules/cart/cart.service.js`
- `order-service/src/modules/order/order.service.js`
- `payment-service/src/modules/payment/payment.service.js`
- `inventory-service/src/modules/inventory/inventory.service.js`

**What was wrong:** Files under `src/modules/<module>/` imported `"../models/index.js"` which resolved to `src/modules/models/index.js` (doesn't exist) instead of `src/models/index.js`.

```diff
- import { Cart, CartItem } from "../models/index.js";
+ import { Cart, CartItem } from "../../models/index.js";
```

Same fix applied for imports of `utils/errors.js`, `clients/product.client.js`, `clients/service.client.js`.

**Impact:** Cart, Order, Payment, and Inventory services all crashed on startup with `ERR_MODULE_NOT_FOUND`.

---

### 4. Product search returned 0 results through gateway
**File:** `api-gateway/src/routes/index.js`
```diff
- const url = req.originalUrl.replace(/^\/api\/v1/, "");
+ const url = req.path.replace(/^\/api\/v1/, "");
```
**Why:** `req.originalUrl` includes the query string (e.g. `/api/v1/products?search=phone`). The proxy was passing both the URL with query string AND `params: req.query`, causing Axios to double the query parameters. Using `req.path` strips the query string, letting Axios add it cleanly from `params`.

**Impact:** Search, pagination, and all filtered product listing worked through the gateway.

---

### 5. Product listing crash: `column "nan" does not exist`
**File:** `product-service/src/modules/product/product.service.js`
```diff
- const offset = (page - 1) * limit;
+ const parsedPage = parseInt(page) || 1;
+ const parsedLimit = parseInt(limit) || 20;
+ const offset = (parsedPage - 1) * parsedLimit;
```
**Why:** `page` and `limit` come from `req.query` as strings. The arithmetic `(page - 1) * limit` could produce `NaN` when query params were missing or malformed, which Sequelize passed to PostgreSQL as a column name.

**Impact:** `GET /api/v1/products` without explicit `page`/`limit` params crashed.

---

### 6. Inventory seed used wrong product IDs
**File:** `inventory-service/src/seed.js`
```diff
- { productId: "1", productName: "iPhone 15 Pro", ... }
- { productId: "2", productName: "Samsung Galaxy S24", ... }
+ // Now fetches real UUIDs from running Product Service
+ const response = await fetch("http://localhost:3002/products?limit=20");
+ // Maps each product's .id (UUID) into inventory records
```
**Why:** Product Service uses Sequelize UUIDs (`5a614589-98cd-...`), but inventory seed hardcoded `"1"`, `"2"`, etc. When Order Service tried to reserve inventory by UUID, it got `NOT_FOUND`.

**Impact:** Full checkout flow (inventory reservation) failed with `Inventory record not found`.

---

## Services & Ports

| Service | Port | Database |
|---------|------|----------|
| API Gateway | 3000 | None |
| User Service | 3001 | MongoDB |
| Product Service | 3002 | PostgreSQL |
| Cart Service | 3003 | PostgreSQL |
| Order Service | 3004 | PostgreSQL |
| Payment Service | 3005 | PostgreSQL |
| Inventory Service | 3006 | PostgreSQL |
| Notification Service | 3007 | MongoDB |

---

## Quick Commands

```bash
# Install all dependencies
npm run install:all

# Seed databases (start Product Service first for inventory seed)
npm run seed:user
npm run seed:product
npm run seed:inventory

# Start all services
npm run start:all

# Run integration tests
npm test
```

**Note:** Inventory seed requires Product Service to be running first (it fetches real product UUIDs via HTTP).

---

## E2E Test Results (verified working)

| Step | Result |
|------|--------|
| Login | `customer@example.com` |
| Search products | 2 results for "phone" |
| Product by slug | iPhone 15 Pro — $999.99 |
| Categories | 3 top-level |
| Inventory check | 50 available |
| Add to cart | subtotal $999.99 |
| Checkout | Order confirmed, payment completed |
| Notifications | 2 (ORDER_CREATED + earlier) |
| Admin orders | 2 orders visible |
