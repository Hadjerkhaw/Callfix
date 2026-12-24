const express = require('express');
const rateLimit = require('express-rate-limit');
const applicationController = require('../controllers/applicationController');
const { authenticate, optionalAuth, requireAdmin } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/errorHandler');

const router = express.Router();

const submitLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 25,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Trop de soumissions. Veuillez réessayer plus tard.' },
});

router.post('/', optionalAuth, submitLimiter, asyncHandler(applicationController.createApplication));
router.get('/', authenticate, asyncHandler(applicationController.getApplications));
router.patch('/:id/status', authenticate, requireAdmin, asyncHandler(applicationController.updateApplicationStatus));
router.delete('/:id', authenticate, requireAdmin, asyncHandler(applicationController.deleteApplication));

module.exports = router;
