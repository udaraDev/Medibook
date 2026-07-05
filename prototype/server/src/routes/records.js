const router = require('express').Router();
const { authenticate, requireRole } = require('../middleware/auth');
const recordService = require('../services/recordService');

// A patient's own visit history + prescriptions.
router.get('/mine', authenticate, requireRole('patient'), async (req, res, next) => {
  try {
    res.json(await recordService.historyForPatient(req.user.id, req.user));
  } catch (err) {
    next(err);
  }
});

// Doctor (or the patient themself) views a patient's records; the ownership /
// role rules and the audit log live in recordService.
router.get('/patients/:id', authenticate, requireRole('doctor', 'patient'), async (req, res, next) => {
  try {
    res.json(await recordService.historyForPatient(Number(req.params.id), req.user));
  } catch (err) {
    next(err);
  }
});

module.exports = router;
