import dotenv from "dotenv";
dotenv.config({ path: "../.env" });

const config = {
  nodeEnv: process.env.NODE_ENV || "development",
  port: parseInt(process.env.PRODUCT_SERVICE_PORT, 10) || 3002,
  databaseUrl: process.env.PRODUCT_DATABASE_URL || "postgresql://postgres:password@localhost:5432/ecommerce_products",
};

export default config;
