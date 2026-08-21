import dotenv from "dotenv";
dotenv.config({ path: "../.env" });

const config = {
  nodeEnv: process.env.NODE_ENV || "development",
  port: parseInt(process.env.ORDER_SERVICE_PORT, 10) || 3004,
  databaseUrl: process.env.ORDER_DATABASE_URL || "postgresql://postgres:password@localhost:5432/ecommerce_orders",
  cartServiceUrl: process.env.CART_SERVICE_URL || "http://localhost:3003",
  inventoryServiceUrl: process.env.INVENTORY_SERVICE_URL || "http://localhost:3006",
  paymentServiceUrl: process.env.PAYMENT_SERVICE_URL || "http://localhost:3005",
  notificationServiceUrl: process.env.NOTIFICATION_SERVICE_URL || "http://localhost:3007",
};

export default config;
