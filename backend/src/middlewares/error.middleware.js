const errorMiddleware = (err, req, res, _next) => {
  const statusCode = err.statusCode || 500;

  const response = {
    success: false,
    message: err.isOperational
      ? err.message
      : "Internal Server Error",
    errors: err.isOperational ? err.errors || [] : []
  };

  res.status(statusCode).json(response);
};

export default errorMiddleware;
