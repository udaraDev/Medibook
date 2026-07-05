const router = require('express').Router();
const { authenticate } = require('../middleware/auth');
const notificationService = require('../services/notificationService');

router.get('/mine', authenticate, async (req, res, next) => {
  try {
    res.json(await notificationService.listForUser(req.user.id));
  } catch (err) {
    next(err);
  }
});

module.exports = router;
