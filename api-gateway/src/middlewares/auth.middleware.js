import jwt from "jsonwebtoken";
import config from "../config/index.js";
import { unauthorized, forbidden } from "../utils/response.js";

export const authenticate = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return unauthorized(res, "No token provided");
  }

  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, config.jwtSecret);
    req.user = decoded;
    next();
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return unauthorized(res, "Token expired");
    }
    return unauthorized(res, "Invalid token");
  }
};

export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return unauthorized(res, "Not authenticated");
    }
    if (!roles.includes(req.user.role)) {
      return forbidden(res, "Insufficient permissions");
    }
    next();
  };
};
