import jwt from "jsonwebtoken";
import { AppError, ERROR_CODES } from "../utils/errors.js";

const JWT_SECRET = process.env.JWT_SECRET || "change_me_later";

export const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      throw new AppError("No token provided", 401, ERROR_CODES.UNAUTHORIZED);
    }
    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return next(new AppError("Token expired", 401, ERROR_CODES.TOKEN_EXPIRED));
    }
    if (error.name === "JsonWebTokenError") {
      return next(new AppError("Invalid token", 401, ERROR_CODES.TOKEN_INVALID));
    }
    next(error);
  }
};

export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(new AppError("Not authenticated", 401, ERROR_CODES.UNAUTHORIZED));
    }
    if (!roles.includes(req.user.role)) {
      return next(new AppError("Insufficient permissions", 403, ERROR_CODES.FORBIDDEN));
    }
    next();
  };
};
