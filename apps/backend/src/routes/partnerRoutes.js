const express = require('express');
const partnerController = require('../controllers/partnerController');
const { authenticate, requireAdmin } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/errorHandler');

const router = express.Router();

router.get('/teams', asyncHandler(partnerController.getTeams));
router.post('/teams', authenticate, asyncHandler(partnerController.createTeam));
router.delete('/teams/:id', authenticate, asyncHandler(partnerController.deleteTeam));

router.get('/institutions', asyncHandler(partnerController.getInstitutions));
router.post('/institutions', authenticate, requireAdmin, asyncHandler(partnerController.createInstitution));
router.delete('/institutions/:id', authenticate, requireAdmin, asyncHandler(partnerController.deleteInstitution));

module.exports = router;
