const { validationResult } = require('express-validator');

// Runs after express-validator chains; turns violations into a single 400.
function validate(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ error: errors.array().map((e) => e.msg).join('; ') });
  }
  return next();
}

module.exports = { validate };
