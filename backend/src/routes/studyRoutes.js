const express = require('express');
const router = express.Router();
const studyController = require('../controllers/studyController');
const auth = require('../middleware/auth');

// @route   POST /api/study/start
// @desc    Start study session
// @access  Private
router.post('/start', auth, studyController.startSession);

// @route   POST /api/study/review
// @desc    Submit card review
// @access  Private
router.post('/review', auth, studyController.submitReview);

// @route   GET /api/study/due/:deckId
// @desc    Get due cards for review
// @access  Private
router.get('/due/:deckId', auth, studyController.getDueCards);

// @route   PUT /api/study/end/:sessionId
// @desc    End study session
// @access  Private
router.put('/end/:sessionId', auth, studyController.endSession);

module.exports = router;

