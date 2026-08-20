# E-Commerce Backend

A production-oriented microservices e-commerce backend built with Node.js, Express, and PostgreSQL/MongoDB.

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                       API Gateway (:3000)                   │
│              Routing │ Auth │ Rate Limiting │ CORS           │
└──────┬──────┬──────┬──────┬──────┬──────┬──────┬────────────┘
       │      │      │      │      │      │      │
┌──────▼──┐┌──▼───┐┌─▼──┐┌─▼───┐┌─▼───┐┌─▼───┐┌─▼──────────┐
│  User   ││Prod  ││Cart││Order││Pymnt ││Inven││Notification │
│ Service ││Serv  ││Serv││Serv ││Serv  ││tory ││  Service    │
│ (:3001) ││(:3002││(:3003││(:3004││(:3005││(:3006││ (:3007)    │
└────┬────┘└──┬──┘└──┬──┘└──┬──┘└──┬──┘└──┬──┘└────┬────────┘
     │        │      │      │      │      │         │
┌────▼────┐┌──▼───┐┌─▼──┐┌─▼───┐┌─▼───┐┌─▼───┐┌───▼────────┐
│ MongoDB ││Postgr││Post││Postg││Postg││Postg││   MongoDB   │
│ (users) ││(prod)││(cart)││(ords)││(pay)││(inv)││   (notif)  │
└─────────┘└──────┘└────┘└─────┘└─────┘└─────┘└────────────┘
```

## Services

| Service | Port | Database | Description |
|---------|------|----------|-------------|
| API Gateway | 3000 | - | Single entry point, routing, auth, validation |
| User Service | 3001 | MongoDB | Authentication, users, addresses, RBAC |
| Product Service | 3002 | PostgreSQL | Products, categories, search, filters |
| Cart Service | 3003 | PostgreSQL | Shopping cart, items, totals |
| Order Service | 3004 | PostgreSQL | Orders, checkout, order management |
| Payment Service | 3005 | PostgreSQL | Payment simulation, refunds |
| Inventory Service | 3006 | PostgreSQL | Stock management, reservations |
| Notification Service | 3007 | MongoDB | Notifications, history |

## Project Structure

```
mini-node-system/
├── api-gateway/              # API Gateway service
│   └── src/
│       ├── config/           # Configuration
│       ├── clients/          # HTTP client
│       ├── middlewares/       # Auth, request ID
│       ├── routes/           # Route definitions
│       ├── utils/            # Response helpers
│       └── app.js            # Express app
├── user-service/             # User service (MongoDB)
│   └── src/
│       ├── config/           # DB, config
│       ├── models/           # Mongoose schemas
│       ├── modules/auth/     # Auth module
│       ├── middlewares/       # Auth, validation, error
│       ├── utils/            # Errors, response
│       ├── app.js
│       └── seed.js
├── product-service/          # Product service (PostgreSQL)
│   └── src/
│       ├── config/
│       ├── models/           # Sequelize models
│       ├── modules/product/  # Product module
│       ├── modules/category/ # Category module
│       ├── middlewares/
│       ├── utils/
│       ├── app.js
│       └── seed.js
├── cart-service/             # Cart service (PostgreSQL)
├── order-service/            # Order service (PostgreSQL)
├── payment-service/          # Payment service (PostgreSQL)
├── inventory-service/        # Inventory service (PostgreSQL)
├── notification-service/     # Notification service (MongoDB)
├── tests/                    # Integration tests
├── .env.example              # Environment template
├── .gitignore
└── package.json              # Root package.json
```

## Prerequisites

- Node.js 18+
- MongoDB (running on default port 27017)
- PostgreSQL (running on default port 5432)

## Quick Start

### 1. Install Dependencies

```bash
npm run install:all
```

### 2. Configure Environment

Copy `.env.example` to `.env` (or use defaults):

```bash
cp .env.example .env
```

### 3. Setup Databases

Create PostgreSQL databases:

```sql
CREATE DATABASE ecommerce_products;
CREATE DATABASE ecommerce_cart;
CREATE DATABASE ecommerce_orders;
CREATE DATABASE ecommerce_payments;
CREATE DATABASE ecommerce_inventory;
```

MongoDB databases are created automatically.

### 4. Seed Data

```bash
npm run seed:all
```

This creates:

- **Admin user**: admin@example.com / admin123
- **Customer user**: customer@example.com / customer123
- **10 products** across 5 categories
- **Inventory records** for all products

### 5. Start Services

Start all services:

```bash
npm run start:all
```

Or start individually:

```bash
npm run start:user
npm run start:product
npm run start:cart
npm run start:payment
npm run start:inventory
npm run start:notification
npm run start:order
npm run start:gateway
```

### 6. Run Tests

```bash
npm test
```

## API Endpoints

All endpoints go through the API Gateway at `http://localhost:3000`.

### Authentication

```bash
# Register
POST /api/v1/auth/register
{
  "email": "user@example.com",
  "password": "password123",
  "firstName": "John",
  "lastName": "Doe"
}

# Login
POST /api/v1/auth/login
{
  "email": "admin@example.com",
  "password": "admin123"
}

# Refresh Token
POST /api/v1/auth/refresh-token
{
  "refreshToken": "<refresh_token>"
}

# Get Profile
GET /api/v1/auth/me
Authorization: Bearer <token>

# Update Profile
PUT /api/v1/auth/me
Authorization: Bearer <token>
{
  "firstName": "Updated"
}

# Change Password
PUT /api/v1/auth/me/change-password
Authorization: Bearer <token>
{
  "currentPassword": "oldpass",
  "newPassword": "newpass123"
}
```

### Addresses

```bash
# Add Address
POST /api/v1/auth/me/addresses
Authorization: Bearer <token>
{
  "fullName": "John Doe",
  "phone": "555-0100",
  "street": "123 Main St",
  "city": "Springfield",
  "state": "IL",
  "zipCode": "62701"
}

# Get Addresses
GET /api/v1/auth/me/addresses
Authorization: Bearer <token>

# Update Address
PUT /api/v1/auth/me/addresses/:addressId

# Delete Address
DELETE /api/v1/auth/me/addresses/:addressId

# Set Default
PUT /api/v1/auth/me/addresses/:addressId/default
```

### Products

```bash
# Get All Products
GET /api/v1/products?page=1&limit=20&search=phone&sortBy=price&sortOrder=ASC

# Get Product by ID
GET /api/v1/products/:id

# Get Product by Slug
GET /api/v1/products/slug/:slug

# Filter by Category
GET /api/v1/products?categoryId=<uuid>

# Filter by Brand
GET /api/v1/products?brand=Apple

# Price Range
GET /api/v1/products?minPrice=100&maxPrice=500

# Featured Products
GET /api/v1/products?isFeatured=true

# Admin - Create Product
POST /api/v1/products
Authorization: Bearer <admin_token>
{
  "name": "New Product",
  "price": 29.99,
  "description": "Product description",
  "sku": "NEW-001",
  "status": "active"
}
```

### Categories

```bash
# Get All Categories
GET /api/v1/categories

# Get Category by ID
GET /api/v1/categories/:id

# Admin - Create Category
POST /api/v1/categories
Authorization: Bearer <admin_token>
{
  "name": "New Category",
  "description": "Category description"
}
```

### Cart

```bash
# Get Cart
GET /api/v1/cart
Authorization: Bearer <token>

# Add Item
POST /api/v1/cart/items
Authorization: Bearer <token>
{
  "productId": "<product_id>",
  "quantity": 2
}

# Update Quantity
PUT /api/v1/cart/items/:productId
Authorization: Bearer <token>
{
  "quantity": 5
}

# Remove Item
DELETE /api/v1/cart/items/:productId
Authorization: Bearer <token>

# Clear Cart
DELETE /api/v1/cart
Authorization: Bearer <token>
```

### Orders

```bash
# Create Order (Checkout)
POST /api/v1/orders
Authorization: Bearer <token>
{
  "shippingAddress": {
    "fullName": "John Doe",
    "phone": "555-0100",
    "street": "123 Main St",
    "city": "Springfield",
    "state": "IL",
    "zipCode": "62701",
    "country": "US"
  },
  "paymentSucceed": true
}

# Get My Orders
GET /api/v1/orders/my?page=1&limit=10
Authorization: Bearer <token>

# Get Order by ID
GET /api/v1/orders/:id
Authorization: Bearer <token>

# Cancel Order
POST /api/v1/orders/:id/cancel
Authorization: Bearer <token>

# Admin - Get All Orders
GET /api/v1/admin/orders?status=pending&page=1&limit=20
Authorization: Bearer <admin_token>

# Admin - Update Order Status
PUT /api/v1/admin/orders/:id/status
Authorization: Bearer <admin_token>
{
  "status": "shipped"
}
```

### Payments

```bash
# Get Payment by Order
GET /api/v1/payments/order/:orderId
Authorization: Bearer <token>

# Simulate Payment
POST /api/v1/payments/:id/simulate
Authorization: Bearer <token>
{
  "succeed": true
}

# Admin - Refund
POST /api/v1/payments/:id/refund
Authorization: Bearer <admin_token>
{
  "amount": 29.99,
  "reason": "Customer request"
}
```

### Inventory

```bash
# Get Product Stock
GET /api/v1/inventory/:productId

# Check Availability
GET /api/v1/inventory/:productId/availability?quantity=5

# Admin - Get All Inventory
GET /api/v1/inventory/admin/inventory?page=1&limit=20
Authorization: Bearer <admin_token>

# Admin - Add Stock
POST /api/v1/inventory/admin/inventory
Authorization: Bearer <admin_token>
{
  "productId": "1",
  "productName": "iPhone 15 Pro",
  "sku": "APL-IP15P",
  "quantity": 50
}

# Admin - Adjust Stock
POST /api/v1/inventory/admin/inventory/:productId/adjust
Authorization: Bearer <admin_token>
{
  "adjustment": 10,
  "reason": "Restocked"
}
```

### Notifications

```bash
# Get My Notifications
GET /api/v1/notifications/my?page=1&limit=20
Authorization: Bearer <token>

# Get Unread Count
GET /api/v1/notifications/my/unread-count
Authorization: Bearer <token>

# Mark All as Read
PUT /api/v1/notifications/my/read-all
Authorization: Bearer <token>

# Create Notification (internal)
POST /api/v1/notifications
{
  "userId": "user_id",
  "type": "ORDER_CREATED",
  "title": "Order Confirmed",
  "message": "Your order has been confirmed"
}
```

## Complete E-Commerce Flow

1. Register a user: `POST /api/v1/auth/register`
2. Login: `POST /api/v1/auth/login`
3. Browse products: `GET /api/v1/products`
4. Search/filter: `GET /api/v1/products?search=phone&brand=Apple`
5. Add to cart: `POST /api/v1/cart/items`
6. Update quantity: `PUT /api/v1/cart/items/:productId`
7. Add address: `POST /api/v1/auth/me/addresses`
8. Checkout: `POST /api/v1/orders`
9. View order: `GET /api/v1/orders/my`
10. Cancel order: `POST /api/v1/orders/:id/cancel`

## Key Features

- **JWT Authentication** with refresh tokens
- **RBAC** (Role-Based Access Control) for admin/customer
- **Request/Correlation IDs** for tracing
- **Centralized Error Handling** with consistent response format
- **Input Validation** using Joi
- **Database-per-Service** architecture
- **Simulated Payments** for testing success/failure scenarios
- **Inventory Reservations** with release on failure
- **Notification System** with typed notifications
- **Product Search** with filtering, sorting, and pagination

## Testing Failed Payments

```bash
# Create order with failed payment
POST /api/v1/orders
{
  "shippingAddress": {...},
  "paymentSucceed": false
}
```

## Environment Variables

See `.env.example` for all configuration options.

## Assumptions

- All service URLs use environment variables (no hardcoded localhost in production)
- MongoDB and PostgreSQL are running locally on default ports
- Seed data uses development passwords (admin123, customer123)
- Payment is simulated (no real payment gateway integration)
- Notifications are logged to console (no email/SMS integration yet)
- Product IDs in inventory/seed data use string identifiers for simplicity
- Order IDs from the Order Service use UUIDs
#   e c o m m e r c e - n o d e - a p p  
 