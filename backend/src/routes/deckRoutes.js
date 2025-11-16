const express = require('express');
const router = express.Router();
const deckController = require('../controllers/deckController');
const auth = require('../middleware/auth');

// @route   GET /api/decks
// @desc    Get all decks for user
// @access  Private
router.get('/', auth, deckController.getDecks);

// @route   GET /api/decks/public
// @desc    Browse public decks
// @access  Public
router.get('/public', deckController.getPublicDecks);

// @route   GET /api/decks/:id
// @desc    Get single deck
// @access  Private
router.get('/:id', auth, deckController.getDeck);

// @route   POST /api/decks
// @desc    Create new deck
// @access  Private
router.post('/', auth, deckController.createDeck);

// @route   PUT /api/decks/:id
// @desc    Update deck
// @access  Private
router.put('/:id', auth, deckController.updateDeck);

// @route   DELETE /api/decks/:id
// @desc    Delete deck
// @access  Private
router.delete('/:id', auth, deckController.deleteDeck);

module.exports = router;

