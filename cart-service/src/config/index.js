import dotenv from "dotenv";
dotenv.config({ path: "../.env" });

const config = {
  nodeEnv: process.env.NODE_ENV || "development",
  port: parseInt(process.env.CART_SERVICE_PORT, 10) || 3003,
  databaseUrl: process.env.CART_DATABASE_URL || "postgresql://postgres:password@localhost:5432/ecommerce_cart",
  productServiceUrl: process.env.PRODUCT_SERVICE_URL || "http://localhost:3002",
  inventoryServiceUrl: process.env.INVENTORY_SERVICE_URL || "http://localhost:3006",
};

export default config;
