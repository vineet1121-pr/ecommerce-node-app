import { AppError, ERROR_CODES } from "../utils/errors.js";

export const errorHandler = (err, req, res, _next) => {
  let error = { ...err, message: err.message, statusCode: err.statusCode || 500, errorCode: err.errorCode || ERROR_CODES.INTERNAL_ERROR };

  if (err.name === "ValidationError") {
    const messages = Object.values(err.errors).map((e) => e.message);
    error = new AppError(messages.join(", "), 400, ERROR_CODES.VALIDATION_ERROR);
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    error = new AppError(`Duplicate value for ${field}`, 409, ERROR_CODES.CONFLICT);
  }

  if (err.name === "CastError") {
    error = new AppError("Invalid ID format", 400, ERROR_CODES.BAD_REQUEST);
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
