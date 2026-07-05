// Central error handling: every failure becomes a meaningful JSON response
// with the right status code, and stack traces never reach the client.
class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  if (err instanceof ApiError) {
    return res.status(err.status).json({ error: err.message });
  }
  if (err.name === 'SequelizeUniqueConstraintError') {
    return res.status(409).json({ error: 'That slot has just been taken. Please try again.' });
  }
  if (err.name === 'SequelizeValidationError') {
    return res.status(400).json({ error: err.errors.map((e) => e.message).join('; ') });
  }
  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    return res.status(401).json({ error: 'Invalid or expired token. Please log in again.' });
  }
  console.error('[unhandled]', err);
  return res.status(500).json({ error: 'Something went wrong. Please try again later.' });
}

module.exports = { ApiError, errorHandler };
