const db = require('../config/database');
const logger = require('../utils/logger');

/**
 * Get all cards in a deck
 */
exports.getCards = async (req, res, next) => {
  try {
    const { deckId } = req.params;
    const userId = req.user.id;

    // Check deck access
    const [decks] = await db.query(
      'SELECT id FROM decks WHERE id = ? AND (user_id = ? OR is_public = TRUE)',
      [deckId, userId]
    );

    if (decks.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Deck not found'
      });
    }

    const [cards] = await db.query(
      'SELECT * FROM cards WHERE deck_id = ? ORDER BY position',
      [deckId]
    );

    res.json({
      success: true,
      data: cards
    });
  } catch (error) {
    logger.error('Get cards error:', error);
    next(error);
  }
};

/**
 * Get single card
 */
exports.getCard = async (req, res, next) => {
  try {
    const { id } = req.params;

    const [cards] = await db.query(
      'SELECT * FROM cards WHERE id = ?',
      [id]
    );

    if (cards.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Card not found'
      });
    }

    res.json({
      success: true,
      data: cards[0]
    });
  } catch (error) {
    logger.error('Get card error:', error);
    next(error);
  }
};

/**
 * Create new card
 */
exports.createCard = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { deckId } = req.params;
    const { front, back, hint, image_url } = req.body;

    if (!front || !back) {
      return res.status(400).json({
        success: false,
        message: 'Front and back are required'
      });
    }

    // Check deck ownership
    const [decks] = await db.query(
      'SELECT id FROM decks WHERE id = ? AND user_id = ?',
      [deckId, userId]
    );

    if (decks.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Deck not found'
      });
    }

    // Get next position
    const [maxPos] = await db.query(
      'SELECT COALESCE(MAX(position), 0) + 1 as next_position FROM cards WHERE deck_id = ?',
      [deckId]
    );
    const position = maxPos[0].next_position;

    const [result] = await db.query(
      `INSERT INTO cards (deck_id, front, back, hint, image_url, position)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [deckId, front, back, hint, image_url, position]
    );

    const cardId = result.insertId;

    logger.info(`Card created: ${cardId} in deck ${deckId}`);

    res.status(201).json({
      success: true,
      message: 'Card created successfully',
      data: {
        id: cardId,
        deck_id: deckId,
        front,
        back,
        hint,
        image_url,
        position
      }
    });
  } catch (error) {
    logger.error('Create card error:', error);
    next(error);
  }
};

/**
 * Update card
 */
exports.updateCard = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const { front, back, hint, image_url } = req.body;

    // Check ownership through deck
    const [cards] = await db.query(
      `SELECT c.id FROM cards c
       JOIN decks d ON c.deck_id = d.id
       WHERE c.id = ? AND d.user_id = ?`,
      [id, userId]
    );

    if (cards.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Card not found'
      });
    }

    await db.query(
      `UPDATE cards SET 
        front = COALESCE(?, front),
        back = COALESCE(?, back),
        hint = COALESCE(?, hint),
        image_url = COALESCE(?, image_url)
       WHERE id = ?`,
      [front, back, hint, image_url, id]
    );

    logger.info(`Card updated: ${id}`);

    res.json({
      success: true,
      message: 'Card updated successfully'
    });
  } catch (error) {
    logger.error('Update card error:', error);
    next(error);
  }
};

/**
 * Delete card
 */
exports.deleteCard = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    // Check ownership through deck
    const [cards] = await db.query(
      `SELECT c.id FROM cards c
       JOIN decks d ON c.deck_id = d.id
       WHERE c.id = ? AND d.user_id = ?`,
      [id, userId]
    );

    if (cards.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Card not found'
      });
    }

    await db.query('DELETE FROM cards WHERE id = ?', [id]);

    logger.info(`Card deleted: ${id}`);

    res.json({
      success: true,
      message: 'Card deleted successfully'
    });
  } catch (error) {
    logger.error('Delete card error:', error);
    next(error);
  }
};

/**
 * Bulk create cards
 */
exports.bulkCreateCards = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { deckId } = req.params;
    const { cards } = req.body;

    if (!Array.isArray(cards) || cards.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Cards array is required'
      });
    }

    // Check deck ownership
    const [decks] = await db.query(
      'SELECT id FROM decks WHERE id = ? AND user_id = ?',
      [deckId, userId]
    );

    if (decks.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Deck not found'
      });
    }

    // Get next position
    const [maxPos] = await db.query(
      'SELECT COALESCE(MAX(position), 0) as max_position FROM cards WHERE deck_id = ?',
      [deckId]
    );
    let position = maxPos[0].max_position + 1;

    // Insert cards
    const values = cards.map(card => [
      deckId,
      card.front,
      card.back,
      card.hint || null,
      card.image_url || null,
      position++
    ]);

    await db.query(
      `INSERT INTO cards (deck_id, front, back, hint, image_url, position) VALUES ?`,
      [values]
    );

    logger.info(`${cards.length} cards created in deck ${deckId}`);

    res.status(201).json({
      success: true,
      message: `${cards.length} cards created successfully`
    });
  } catch (error) {
    logger.error('Bulk create cards error:', error);
    next(error);
  }
};

