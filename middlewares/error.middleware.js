const AppError = require("../utils/AppError.js");

// Xử lý lỗi từ Mongoose
const handleMongooseError = (err) => {
  if (err.name === 'CastError') {
    return new AppError(
      `Invalid ${err.path}: ${err.value}`,
      400
    );
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    return new AppError(
      `Duplicate value for ${field}. Please use another value!`,
      409
    );
  }

  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors)
      .map(val => val.message)
      .join('. ');
    return new AppError(messages, 400);
  }

  return err;
};

// Global error middleware
const errorHandler = (err, req, res, next) => {
  let error = err;

  // Xử lý lỗi Mongoose
  error = handleMongooseError(error);

  const statusCode = error.statusCode || 500;

  // Log lỗi chi tiết ở server (dev mode)
  if (process.env.NODE_ENV === 'development') {
    console.error('ERROR:', error.stack);
  } else if (!error.isOperational) {
    console.error('CRITICAL ERROR:', error);
  }

  // Trả response cho client
  res.status(statusCode).json({
    success: false,
    status: error.status || (statusCode >= 500 ? 'error' : 'fail'),
    message: error.isOperational
      ? error.message
      : 'Something went wrong on the server!',
    ...(process.env.NODE_ENV === 'development' && { stack: error.stack })
  });
};

// Middleware cho route không tồn tại (404)
const notFoundHandler = (req, res, next) => {
  const error = new AppError(
    `Route ${req.method} ${req.originalUrl} not found`,
    404
  );
  next(error);
};

module.exports = {
  errorHandler,
  notFoundHandler
};
