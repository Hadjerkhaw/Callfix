const express = require('express');
const multer = require('multer');
const rateLimit = require('express-rate-limit');
const fileController = require('../controllers/fileController');
const { authenticate, optionalAuth } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/errorHandler');

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
});

const uploadLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 40,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Trop de téléversements. Veuillez réessayer plus tard.' },
});

router.post('/public-image', authenticate, uploadLimiter, upload.single('file'), asyncHandler(fileController.uploadPublicImage));
router.get('/public/:id', asyncHandler(fileController.getPublicImage));

router.post('/cv', optionalAuth, uploadLimiter, upload.single('file'), asyncHandler(fileController.uploadCv));
router.get('/cv/:id', authenticate, asyncHandler(fileController.getPrivateCv));

module.exports = router;
