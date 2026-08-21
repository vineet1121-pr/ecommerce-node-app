export const ERROR_CODES = {
  VALIDATION_ERROR: "VALIDATION_ERROR",
  UNAUTHORIZED: "UNAUTHORIZED",
  FORBIDDEN: "FORBIDDEN",
  NOT_FOUND: "NOT_FOUND",
  CONFLICT: "CONFLICT",
  BAD_REQUEST: "BAD_REQUEST",
  INTERNAL_ERROR: "INTERNAL_ERROR",
  ORDER_NOT_FOUND: "ORDER_NOT_FOUND",
  ORDER_CANNOT_BE_CANCELLED: "ORDER_CANNOT_BE_CANCELLED",
  PAYMENT_FAILED: "PAYMENT_FAILED",
  INSUFFICIENT_STOCK: "INSUFFICIENT_STOCK",
  CART_EMPTY: "CART_EMPTY",
};

export class AppError extends Error {
  constructor(message, statusCode, errorCode) {
    super(message);
    this.statusCode = statusCode;
    this.errorCode = errorCode || "ERROR";
    this.isOperational = true;
  }
}
