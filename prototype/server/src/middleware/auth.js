// THE security choke point (report sections 4.2 / 6.3): every protected route
// passes through authenticate() then requireRole() before any service runs.
const jwt = require('jsonwebtoken');
const { ApiError } = require('./errors');
const { User } = require('../models');

async function authenticate(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return next(new ApiError(401, 'Authentication required.'));
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findByPk(payload.sub);
    if (!user || !user.active || user.role !== payload.role) {
      return next(new ApiError(401, 'Account is inactive or no longer available.'));
    }
    req.user = { id: user.id, role: user.role, name: user.name };
    return next();
  } catch (err) {
    return next(err); // mapped to 401 by the error handler
  }
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) return next(new ApiError(401, 'Authentication required.'));
    if (!roles.includes(req.user.role)) {
      return next(new ApiError(403, 'You are not allowed to perform this action.'));
    }
    return next();
  };
}

module.exports = { authenticate, requireRole };
