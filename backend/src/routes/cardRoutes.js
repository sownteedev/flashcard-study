const express = require('express');
const router = express.Router();
const cardController = require('../controllers/cardController');
const auth = require('../middleware/auth');

// @route   GET /api/cards/deck/:deckId
// @desc    Get all cards in deck
// @access  Private
router.get('/deck/:deckId', auth, cardController.getCards);

// @route   GET /api/cards/:id
// @desc    Get single card
// @access  Private
router.get('/:id', auth, cardController.getCard);

// @route   POST /api/cards/deck/:deckId
// @desc    Create new card
// @access  Private
router.post('/deck/:deckId', auth, cardController.createCard);

// @route   POST /api/cards/deck/:deckId/bulk
// @desc    Bulk create cards
// @access  Private
router.post('/deck/:deckId/bulk', auth, cardController.bulkCreateCards);

// @route   PUT /api/cards/:id
// @desc    Update card
// @access  Private
router.put('/:id', auth, cardController.updateCard);

// @route   DELETE /api/cards/:id
// @desc    Delete card
// @access  Private
router.delete('/:id', auth, cardController.deleteCard);

module.exports = router;

