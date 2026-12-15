export function notFoundHandler(req, res, _next) {
  res.set('Cache-Control', 'no-store');
  res.status(404).json({
    error: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

export function errorHandler(err, _req, res, _next) {
  res.set('Cache-Control', 'no-store');

  if (err?.code === '22P02' || err?.code === '23514') {
    return res.status(400).json({
      error: err.message || 'Invalid database input or constraint violation.',
    });
  }

  if (err?.code === '23505') {
    return res.status(409).json({
      error: 'Duplicate record conflict.',
    });
  }

  const statusCode = err.statusCode || 500;
  return res.status(statusCode).json({
    error: err.message || 'Internal Server Error',
  });
}
