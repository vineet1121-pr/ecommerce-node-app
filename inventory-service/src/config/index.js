import dotenv from "dotenv";
dotenv.config({ path: "../.env" });

const config = {
  nodeEnv: process.env.NODE_ENV || "development",
  port: parseInt(process.env.INVENTORY_SERVICE_PORT, 10) || 3006,
  databaseUrl: process.env.INVENTORY_DATABASE_URL || "postgresql://postgres:password@localhost:5432/ecommerce_inventory",
};

export default config;
