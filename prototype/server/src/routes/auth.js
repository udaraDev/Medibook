const router = require('express').Router();
const { body } = require('express-validator');
const { validate } = require('../middleware/validate');
const authService = require('../services/authService');

router.post(
  '/register',
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('A valid email is required'),
  body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
  body('phone').optional().trim(),
  body('dateOfBirth').optional().isISO8601().withMessage('Date of birth must be a date'),
  body('role').optional().equals('patient').withMessage('Public registration is for patients only'),
  validate,
  async (req, res, next) => {
    try {
      const { name, email, password, phone, dateOfBirth } = req.body;
      const result = await authService.registerUser({ name, email, password, phone, dateOfBirth });
      res.status(201).json(result);
    } catch (err) {
      next(err);
    }
  }
);

router.post(
  '/login',
  body('email').isEmail().withMessage('A valid email is required'),
  body('password').notEmpty().withMessage('Password is required'),
  validate,
  async (req, res, next) => {
    try {
      res.json(await authService.login(req.body));
    } catch (err) {
      next(err);
    }
  }
);

module.exports = router;
