const db = require('../config/database');
const logger = require('../utils/logger');
const SpacedRepetition = require('../utils/spacedRepetition');

/**
 * Start study session
 */
exports.startSession = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { deckId, mode = 'study' } = req.body;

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

    // Create session
    const [result] = await db.query(
      `INSERT INTO study_sessions (user_id, deck_id, mode)
       VALUES (?, ?, ?)`,
      [userId, deckId, mode]
    );

    const sessionId = result.insertId;

    logger.info(`Study session started: ${sessionId} for deck ${deckId}`);

    res.status(201).json({
      success: true,
      message: 'Study session started',
      data: {
        sessionId,
        deckId,
        mode
      }
    });
  } catch (error) {
    logger.error('Start session error:', error);
    next(error);
  }
};

/**
 * Submit card review (for spaced repetition)
 */
exports.submitReview = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { cardId, quality } = req.body; // quality: 'again', 'hard', 'good', 'easy'

    if (!cardId || quality === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Card ID and quality are required'
      });
    }

    // Convert button to quality number
    const qualityNum = SpacedRepetition.buttonToQuality(quality);

    // Get last review
    const [lastReviews] = await db.query(
      `SELECT repetitions, easiness_factor, interval_days
       FROM reviews
       WHERE user_id = ? AND card_id = ?
       ORDER BY reviewed_at DESC
       LIMIT 1`,
      [userId, cardId]
    );

    const lastReview = lastReviews[0] || {
      repetitions: 0,
      easiness_factor: 2.5,
      interval_days: 0
    };

    // Calculate next review
    const result = SpacedRepetition.calculate(
      qualityNum,
      lastReview.repetitions,
      lastReview.easiness_factor,
      lastReview.interval_days
    );

    // Insert new review
    await db.query(
      `INSERT INTO reviews (user_id, card_id, quality, repetitions, easiness_factor, interval_days, next_review)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        userId,
        cardId,
        qualityNum,
        result.repetitions,
        result.easinessFactor,
        result.interval,
        result.nextReview
      ]
    );

    // Update user stats
    await db.query(
      `UPDATE user_stats SET 
        total_cards_studied = total_cards_studied + 1,
        cards_mastered = (SELECT COUNT(DISTINCT card_id) FROM reviews WHERE user_id = ? AND repetitions >= 3)
       WHERE user_id = ?`,
      [userId, userId]
    );

    // Update streak
    await updateStreak(userId);

    logger.info(`Review submitted: card ${cardId}, quality ${quality}`);

    res.json({
      success: true,
      message: 'Review submitted successfully',
      data: {
        nextReview: result.nextReview,
        interval: result.interval,
        intervalDisplay: SpacedRepetition.getIntervalDisplay(result.interval)
      }
    });
  } catch (error) {
    logger.error('Submit review error:', error);
    next(error);
  }
};

/**
 * Get due cards for spaced repetition
 */
exports.getDueCards = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { deckId } = req.params;

    // Get all cards in deck
    const [cards] = await db.query(
      `SELECT c.*, r.next_review, r.interval_days, r.repetitions
       FROM cards c
       LEFT JOIN (
         SELECT card_id, next_review, interval_days, repetitions
         FROM reviews
         WHERE user_id = ? AND reviewed_at IN (
           SELECT MAX(reviewed_at) FROM reviews WHERE user_id = ? GROUP BY card_id
         )
       ) r ON c.id = r.card_id
       WHERE c.deck_id = ?
       ORDER BY r.next_review IS NULL DESC, r.next_review ASC`,
      [userId, userId, deckId]
    );

    // Filter due cards
    const dueCards = SpacedRepetition.getDueCards(cards);

    res.json({
      success: true,
      data: {
        dueCards,
        totalCards: cards.length,
        dueCount: dueCards.length
      }
    });
  } catch (error) {
    logger.error('Get due cards error:', error);
    next(error);
  }
};

/**
 * End study session
 */
exports.endSession = async (req, res, next) => {
  try {
    const { sessionId } = req.params;
    const { cardsStudied, cardsCorrect, durationSeconds } = req.body;

    await db.query(
      `UPDATE study_sessions SET 
        cards_studied = ?,
        cards_correct = ?,
        duration_seconds = ?,
        ended_at = NOW()
       WHERE id = ?`,
      [cardsStudied, cardsCorrect, durationSeconds, sessionId]
    );

    // Update user stats
    const [session] = await db.query(
      'SELECT user_id FROM study_sessions WHERE id = ?',
      [sessionId]
    );

    if (session.length > 0) {
      await db.query(
        `UPDATE user_stats SET 
          total_study_time = total_study_time + ?
         WHERE user_id = ?`,
        [durationSeconds, session[0].user_id]
      );
    }

    logger.info(`Study session ended: ${sessionId}`);

    res.json({
      success: true,
      message: 'Study session ended',
      data: {
        cardsStudied,
        cardsCorrect,
        accuracy: cardsStudied > 0 ? (cardsCorrect / cardsStudied * 100).toFixed(1) : 0
      }
    });
  } catch (error) {
    logger.error('End session error:', error);
    next(error);
  }
};

/**
 * Get study statistics
 */
exports.getStats = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const [stats] = await db.query(
      'SELECT * FROM user_stats WHERE user_id = ?',
      [userId]
    );

    // Get recent sessions
    const [recentSessions] = await db.query(
      `SELECT ss.*, d.name as deck_name
       FROM study_sessions ss
       JOIN decks d ON ss.deck_id = d.id
       WHERE ss.user_id = ?
       ORDER BY ss.started_at DESC
       LIMIT 10`,
      [userId]
    );

    // Get study activity (last 30 days)
    const [activity] = await db.query(
      `SELECT DATE(started_at) as date, 
              COUNT(*) as sessions,
              SUM(cards_studied) as cards,
              SUM(duration_seconds) as duration
       FROM study_sessions
       WHERE user_id = ? AND started_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
       GROUP BY DATE(started_at)
       ORDER BY date DESC`,
      [userId]
    );

    res.json({
      success: true,
      data: {
        stats: stats[0] || {},
        recentSessions,
        activity
      }
    });
  } catch (error) {
    logger.error('Get stats error:', error);
    next(error);
  }
};

/**
 * Helper: Update user streak
 */
async function updateStreak(userId) {
  try {
    const [lastStudy] = await db.query(
      'SELECT last_study_date FROM users WHERE id = ?',
      [userId]
    );

    const today = new Date().toISOString().split('T')[0];
    const lastDate = lastStudy[0]?.last_study_date 
      ? new Date(lastStudy[0].last_study_date).toISOString().split('T')[0]
      : null;

    if (lastDate === today) {
      // Already studied today
      return;
    }

    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];

    let newStreak = 1;
    if (lastDate === yesterdayStr) {
      // Continue streak
      const [user] = await db.query(
        'SELECT streak_days FROM users WHERE id = ?',
        [userId]
      );
      newStreak = (user[0]?.streak_days || 0) + 1;
    }

    // Update streak
    await db.query(
      `UPDATE users SET 
        streak_days = ?,
        last_study_date = CURDATE()
       WHERE id = ?`,
      [newStreak, userId]
    );

    // Update stats
    await db.query(
      `UPDATE user_stats SET 
        current_streak = ?,
        longest_streak = GREATEST(longest_streak, ?)
       WHERE user_id = ?`,
      [newStreak, newStreak, userId]
    );
  } catch (error) {
    logger.error('Update streak error:', error);
  }
}

module.exports = exports;

