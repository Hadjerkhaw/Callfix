const express = require('express');
const tipController = require('../controllers/tipController');
const { authenticate, optionalAuth, requireAdmin } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/errorHandler');

const router = express.Router();

router.get('/', optionalAuth, asyncHandler(tipController.getTips));
router.post('/', optionalAuth, asyncHandler(tipController.createTip));
router.put('/:id', authenticate, requireAdmin, asyncHandler(tipController.updateTip));
router.delete('/:id', authenticate, requireAdmin, asyncHandler(tipController.deleteTip));

module.exports = router;
