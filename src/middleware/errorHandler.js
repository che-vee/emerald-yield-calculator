const { AppError } = require("../utils/errors");

/**
 * Error handler middleware
 */
function errorHandler(err, req, res, next) {
  let statusCode = 500;
  let message = "Internal server error";

  // Handle custom AppError
  if (err instanceof AppError) {
    statusCode = err.statusCode;
    message = err.message;
  }
  // Handle Mongoose validation errors
  else if (err.name === "ValidationError") {
    statusCode = 400;
    message = err.message;
  }
  // Handle validation-like errors by message content
  else if (
    err.message &&
    (err.message.includes("must be") ||
      err.message.includes("required") ||
      err.message.includes("Invalid") ||
      err.message.includes("cannot be"))
  ) {
    statusCode = 400;
    message = err.message;
  }

  // Log errors
  if (statusCode >= 500) {
    console.error("Error:", err.message);
  }

  res.status(statusCode).json({ error: message });
}

/**
 * 404 Not Found handler
 */
function notFoundHandler(req, res) {
  res.status(404).json({
    error: `Route ${req.originalUrl} not found`,
  });
}

module.exports = {
  errorHandler,
  notFoundHandler,
};
