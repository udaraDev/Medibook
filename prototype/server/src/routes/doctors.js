const router = require('express').Router();
const { authenticate } = require('../middleware/auth');
const scheduleService = require('../services/scheduleService');

// Doctor discovery + availability (any authenticated user).
router.get('/', authenticate, async (req, res, next) => {
  try {
    res.json(await scheduleService.listDoctors(req.query.specialty));
  } catch (err) {
    next(err);
  }
});

router.get('/:id/sessions', authenticate, async (req, res, next) => {
  try {
    res.json(await scheduleService.sessionsForDoctor(Number(req.params.id)));
  } catch (err) {
    next(err);
  }
});

module.exports = router;
