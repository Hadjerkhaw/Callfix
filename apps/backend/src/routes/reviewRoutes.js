const express = require('express');
const reviewController = require('../controllers/reviewController');
const { authenticate, optionalAuth, requireAdmin } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/errorHandler');

const router = express.Router();

router.get('/', optionalAuth, asyncHandler(reviewController.getReviews));
router.post('/', authenticate, asyncHandler(reviewController.createReview));
router.patch('/:id/status', authenticate, requireAdmin, asyncHandler(reviewController.updateReviewStatus));
router.delete('/:id', authenticate, asyncHandler(reviewController.deleteReview));

module.exports = router;
