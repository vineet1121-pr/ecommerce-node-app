import dotenv from "dotenv";
dotenv.config({ path: "../.env" });

const config = {
  nodeEnv: process.env.NODE_ENV || "development",
  port: parseInt(process.env.USER_SERVICE_PORT, 10) || 3001,
  mongoUri: process.env.USER_MONGODB_URI || "mongodb://localhost:27017/ecommerce_users",
  jwt: {
    secret: process.env.JWT_SECRET || "change_me_later",
    expiresIn: process.env.JWT_EXPIRES_IN || "15m",
  },
  refreshToken: {
    secret: process.env.REFRESH_TOKEN_SECRET || "change_me_later",
    expiresIn: process.env.REFRESH_TOKEN_EXPIRES_IN || "7d",
  },
};

const required = ["JWT_SECRET", "REFRESH_TOKEN_SECRET"];
for (const key of required) {
  if (!process.env[key] || process.env[key] === "change_me_later") {
    if (process.env.NODE_ENV === "production") {
      throw new Error(`Missing required env var: ${key}`);
    }
  }
}

export default config;
