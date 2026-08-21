import dotenv from "dotenv";
dotenv.config({ path: "../.env" });

const config = {
  nodeEnv: process.env.NODE_ENV || "development",
  port: parseInt(process.env.PAYMENT_SERVICE_PORT, 10) || 3005,
  databaseUrl: process.env.PAYMENT_DATABASE_URL || "postgresql://postgres:password@localhost:5432/ecommerce_payments",
};

export default config;
