const express = require('express');
const serviceController = require('../controllers/serviceController');
const { authenticate } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/errorHandler');

const router = express.Router();

router.get('/', asyncHandler(serviceController.getAllServices));
router.post('/', authenticate, asyncHandler(serviceController.createService));
router.put('/:id', authenticate, asyncHandler(serviceController.updateService));
router.delete('/:id', authenticate, asyncHandler(serviceController.deleteService));

module.exports = router;
