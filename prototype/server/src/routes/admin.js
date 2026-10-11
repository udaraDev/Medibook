const router = require('express').Router();
const { body } = require('express-validator');
const { validate } = require('../middleware/validate');
const { authenticate, requireRole } = require('../middleware/auth');
const authService = require('../services/authService');
const scheduleService = require('../services/scheduleService');

router.use(authenticate, requireRole('admin'));

router.get('/sessions', async (req, res, next) => {
  try {
    res.json(await scheduleService.listAllUpcoming());
  } catch (err) {
    next(err);
  }
});

router.post(
  '/sessions',
  body('doctorId').isInt().withMessage('doctorId is required'),
  body('date').isISO8601().withMessage('date must be YYYY-MM-DD'),
  body('startTime').matches(/^\d{2}:\d{2}$/).withMessage('startTime must be HH:MM'),
  body('endTime').matches(/^\d{2}:\d{2}$/).withMessage('endTime must be HH:MM'),
  body('capacity').isInt({ min: 1, max: 200 }).withMessage('capacity must be 1-200'),
  validate,
  async (req, res, next) => {
    try {
      const session = await scheduleService.createSession(Number(req.body.doctorId), req.body);
      res.status(201).json(session);
    } catch (err) {
      next(err);
    }
  }
);

router.patch(
  '/sessions/:id',
  body('date').optional().isISO8601({ strict: true }).withMessage('date must be YYYY-MM-DD'),
  body('startTime').optional().matches(/^([01]\d|2[0-3]):[0-5]\d$/).withMessage('startTime must be HH:MM'),
  body('endTime').optional().matches(/^([01]\d|2[0-3]):[0-5]\d$/).withMessage('endTime must be HH:MM'),
  body('capacity').optional().isInt({ min: 1, max: 200 }).withMessage('capacity must be 1-200'),
  validate,
  async (req, res, next) => {
    try {
      res.json(await scheduleService.updateSession(Number(req.params.id), req.body));
    } catch (err) {
      next(err);
    }
  }
);

router.patch('/sessions/:id/cancel', async (req, res, next) => {
  try {
    res.json(await scheduleService.cancelSession(Number(req.params.id)));
  } catch (err) {
    next(err);
  }
});

router.get('/staff', async (req, res, next) => {
  try {
    res.json(await authService.listStaff());
  } catch (err) {
    next(err);
  }
});

router.post(
  '/staff',
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('A valid email is required'),
  body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
  body('role').isIn(['doctor', 'admin']).withMessage('Role must be doctor or admin'),
  validate,
  async (req, res, next) => {
    try {
      res.status(201).json(await authService.createStaff(req.body));
    } catch (err) {
      next(err);
    }
  }
);

router.patch('/staff/:id/deactivate', async (req, res, next) => {
  try {
    res.json(await authService.deactivateUser(Number(req.params.id)));
  } catch (err) {
    next(err);
  }
});

router.get('/report', async (req, res, next) => {
  try {
    res.json(await scheduleService.report());
  } catch (err) {
    next(err);
  }
});

module.exports = router;
