const express = require('express');
const router = express.Router();
const studyController = require('../controllers/studyController');
const auth = require('../middleware/auth');

// @route   GET /api/stats
// @desc    Get user statistics
// @access  Private
router.get('/', auth, studyController.getStats);

module.exports = router;

