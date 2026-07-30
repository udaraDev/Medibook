const router = require('express').Router();
const { authenticate, requireRole } = require('../middleware/auth');
const bookingService = require('../services/bookingService');
const scheduleService = require('../services/scheduleService');
const { Session } = require('../models');
const { ApiError } = require('../middleware/errors');

// Doctor's own upcoming sessions.
router.get('/mine', authenticate, requireRole('doctor'), async (req, res, next) => {
  try {
    res.json(await scheduleService.sessionsForDoctor(req.user.id));
  } catch (err) {
    next(err);
  }
});

// Ordered patient queue for one of the doctor's sessions.
router.get('/:id/queue', authenticate, requireRole('doctor'), async (req, res, next) => {
  try {
    res.json(await bookingService.queueForSession(Number(req.params.id), req.user.id));
  } catch (err) {
    next(err);
  }
});

// All upcoming open sessions for booking.
router.get('/upcoming', authenticate, async (req, res, next) => {
  try {
    res.json(await scheduleService.listAllUpcoming());
  } catch (err) {
    next(err);
  }
});

router.get('/:id', authenticate, async (req, res, next) => {
  try {
    const session = await Session.findByPk(Number(req.params.id), {
      include: [{ association: 'doctor', attributes: ['id', 'name', 'specialty'] }],
    });
    if (!session) throw new ApiError(404, 'Session not found.');
    res.json(session);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
