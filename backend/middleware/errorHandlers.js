const AppError = require('../utils/AppError');

function notFoundHandler(req, res, next) {
  next(new AppError(404, `Route ${req.method} ${req.originalUrl} was not found.`));
}

function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  let status = 500;
  let message = 'An unexpected server error occurred.';
  let errors;

  if (error instanceof AppError) {
    status = error.statusCode;
    message = error.message;
    errors = error.details;
  } else if (error.name === 'ValidationError') {
    status = 400;
    message = 'Validation failed.';
    errors = Object.values(error.errors).map((item) => item.message);
  } else if (error.code === 11000) {
    status = 409;
    const field = Object.keys(error.keyPattern || error.keyValue || {})[0];
    message = field ? `${field} already exists.` : 'A record with these values already exists.';
  } else if (error.name === 'CastError') {
    status = 400;
    message = `Invalid ${error.path || 'value'}.`;
  } else if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
    status = 400;
    message = 'Request body contains invalid JSON.';
  }

  const response = { success: false, message };
  if (errors) response.errors = errors;
  return res.status(status).json(response);
}

module.exports = { errorHandler, notFoundHandler };
