const router = require('express').Router();
const { body } = require('express-validator');
const { validate } = require('../middleware/validate');
const { authenticate, requireRole } = require('../middleware/auth');
const bookingService = require('../services/bookingService');
const recordService = require('../services/recordService');

// Patients book; the transactional slot assignment lives in bookingService.
router.post(
  '/',
  authenticate,
  requireRole('patient'),
  body('sessionId').isInt().withMessage('sessionId is required'),
  validate,
  async (req, res, next) => {
    try {
      const appointment = await bookingService.book(Number(req.body.sessionId), req.user.id);
      res.status(201).json(appointment);
    } catch (err) {
      next(err);
    }
  }
);

router.get('/mine', authenticate, requireRole('patient'), async (req, res, next) => {
  try {
    res.json(await bookingService.listForPatient(req.user.id));
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', authenticate, requireRole('patient'), async (req, res, next) => {
  try {
    res.json(await bookingService.cancel(Number(req.params.id), req.user.id));
  } catch (err) {
    next(err);
  }
});

// Doctor issues a prescription for one of their appointments.
router.post(
  '/:id/prescription',
  authenticate,
  requireRole('doctor'),
  body('diagnosis').trim().notEmpty().withMessage('Diagnosis is required'),
  body('medications').trim().notEmpty().withMessage('Medications are required'),
  validate,
  async (req, res, next) => {
    try {
      const prescription = await recordService.issuePrescription(
        Number(req.params.id),
        req.user.id,
        req.body
      );
      res.status(201).json(prescription);
    } catch (err) {
      next(err);
    }
  }
);

module.exports = router;
