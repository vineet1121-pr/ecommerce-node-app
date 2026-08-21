import dotenv from "dotenv";
dotenv.config({ path: "../.env" });

const config = {
  nodeEnv: process.env.NODE_ENV || "development",
  port: parseInt(process.env.NOTIFICATION_SERVICE_PORT, 10) || 3007,
  mongoUri: process.env.NOTIFICATION_MONGODB_URI || "mongodb://localhost:27017/ecommerce_notifications",
};

export default config;
