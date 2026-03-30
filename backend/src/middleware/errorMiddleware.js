const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;

  if (process.env.NODE_ENV !== 'production') {
    console.error(err);
  }

  res.status(statusCode).json({
    status: 'error',
    message: err.message || 'Something went wrong.',
  });
};

module.exports = { errorHandler };
