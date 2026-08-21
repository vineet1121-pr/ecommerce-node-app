import { AppError, ERROR_CODES } from "../utils/errors.js";

export const errorHandler = (err, req, res, _next) => {
  let error = { ...err, message: err.message, statusCode: err.statusCode || 500, errorCode: err.errorCode || ERROR_CODES.INTERNAL_ERROR };

  if (err.name === "SequelizeValidationError") {
    const messages = err.errors.map((e) => e.message).join(", ");
    error = new AppError(messages, 400, ERROR_CODES.VALIDATION_ERROR);
  }

  if (err.name === "SequelizeUniqueConstraintError") {
    const field = err.errors[0]?.path || "field";
    error = new AppError(`Duplicate value for ${field}`, 409, ERROR_CODES.CONFLICT);
  }

  if (process.env.NODE_ENV !== "development" && error.statusCode === 500) {
    error.message = "Internal server error";
  }

  res.status(error.statusCode).json({
    success: false,
    message: error.message,
    errorCode: error.errorCode,
  });
};

export const notFound = (req, res, _next) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`,
    errorCode: "NOT_FOUND",
  });
};
