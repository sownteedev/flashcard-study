const db = require('../config/database');
const logger = require('../utils/logger');

/**
 * Get all decks for user
 */
exports.getDecks = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { search = '', category = '' } = req.query;

    let query = `
      SELECT d.*, 
        (SELECT COUNT(*) FROM cards WHERE deck_id = d.id) as card_count,
        (SELECT AVG(rating) FROM deck_ratings WHERE deck_id = d.id) as avg_rating
      FROM decks d
      WHERE d.user_id = ?
    `;
    const params = [userId];

    if (search) {
      query += ` AND (d.name LIKE ? OR d.description LIKE ?)`;
      const searchPattern = `%${search}%`;
      params.push(searchPattern, searchPattern);
    }

    if (category) {
      query += ` AND d.category = ?`;
      params.push(category);
    }

    query += ` ORDER BY d.updated_at DESC`;

    const [decks] = await db.query(query, params);

    res.json({
      success: true,
      data: decks
    });
  } catch (error) {
    logger.error('Get decks error:', error);
    next(error);
  }
};

/**
 * Get single deck
 */
exports.getDeck = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const [decks] = await db.query(
      `SELECT d.*, 
        (SELECT COUNT(*) FROM cards WHERE deck_id = d.id) as card_count,
        (SELECT AVG(rating) FROM deck_ratings WHERE deck_id = d.id) as avg_rating
       FROM decks d
       WHERE d.id = ? AND (d.user_id = ? OR d.is_public = TRUE)`,
      [id, userId]
    );

    if (decks.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Deck not found'
      });
    }

    // Get cards
    const [cards] = await db.query(
      'SELECT * FROM cards WHERE deck_id = ? ORDER BY position',
      [id]
    );

    // Get tags
    const [tags] = await db.query(
      `SELECT t.* FROM tags t
       JOIN deck_tags dt ON t.id = dt.tag_id
       WHERE dt.deck_id = ?`,
      [id]
    );

    res.json({
      success: true,
      data: {
        ...decks[0],
        cards,
        tags
      }
    });
  } catch (error) {
    logger.error('Get deck error:', error);
    next(error);
  }
};

/**
 * Create new deck
 */
exports.createDeck = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { name, description, category, is_public = false, color = '#3B82F6' } = req.body;

    if (!name) {
      return res.status(400).json({
        success: false,
        message: 'Deck name is required'
      });
    }

    const [result] = await db.query(
      `INSERT INTO decks (user_id, name, description, category, is_public, color)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [userId, name, description, category, is_public, color]
    );

    const deckId = result.insertId;

    logger.info(`Deck created: ${deckId} by user ${userId}`);

    res.status(201).json({
      success: true,
      message: 'Deck created successfully',
      data: {
        id: deckId,
        name,
        description,
        category,
        is_public,
        color
      }
    });
  } catch (error) {
    logger.error('Create deck error:', error);
    next(error);
  }
};

/**
 * Update deck
 */
exports.updateDeck = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const { name, description, category, is_public, color } = req.body;

    // Check ownership
    const [decks] = await db.query(
      'SELECT id FROM decks WHERE id = ? AND user_id = ?',
      [id, userId]
    );

    if (decks.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Deck not found'
      });
    }

    await db.query(
      `UPDATE decks SET 
        name = COALESCE(?, name),
        description = COALESCE(?, description),
        category = COALESCE(?, category),
        is_public = COALESCE(?, is_public),
        color = COALESCE(?, color)
       WHERE id = ?`,
      [name, description, category, is_public, color, id]
    );

    logger.info(`Deck updated: ${id}`);

    res.json({
      success: true,
      message: 'Deck updated successfully'
    });
  } catch (error) {
    logger.error('Update deck error:', error);
    next(error);
  }
};

/**
 * Delete deck
 */
exports.deleteDeck = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    // Check ownership
    const [decks] = await db.query(
      'SELECT id FROM decks WHERE id = ? AND user_id = ?',
      [id, userId]
    );

    if (decks.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Deck not found'
      });
    }

    await db.query('DELETE FROM decks WHERE id = ?', [id]);

    logger.info(`Deck deleted: ${id}`);

    res.json({
      success: true,
      message: 'Deck deleted successfully'
    });
  } catch (error) {
    logger.error('Delete deck error:', error);
    next(error);
  }
};

/**
 * Get public decks (browse)
 */
exports.getPublicDecks = async (req, res, next) => {
  try {
    const { search = '', category = '', page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;

    let query = `
      SELECT d.*, u.username as author,
        (SELECT COUNT(*) FROM cards WHERE deck_id = d.id) as card_count,
        (SELECT AVG(rating) FROM deck_ratings WHERE deck_id = d.id) as avg_rating,
        (SELECT COUNT(*) FROM deck_ratings WHERE deck_id = d.id) as rating_count
      FROM decks d
      JOIN users u ON d.user_id = u.id
      WHERE d.is_public = TRUE
    `;
    const params = [];

    if (search) {
      query += ` AND (d.name LIKE ? OR d.description LIKE ?)`;
      const searchPattern = `%${search}%`;
      params.push(searchPattern, searchPattern);
    }

    if (category) {
      query += ` AND d.category = ?`;
      params.push(category);
    }

    query += ` ORDER BY d.updated_at DESC LIMIT ? OFFSET ?`;
    params.push(parseInt(limit), parseInt(offset));

    const [decks] = await db.query(query, params);

    res.json({
      success: true,
      data: decks
    });
  } catch (error) {
    logger.error('Get public decks error:', error);
    next(error);
  }
};

