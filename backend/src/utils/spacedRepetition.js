/**
 * Spaced Repetition Algorithm - SM-2 (SuperMemo 2)
 * 
 * Quality ratings:
 * 5 - Perfect response
 * 4 - Correct response after hesitation
 * 3 - Correct response with difficulty
 * 2 - Incorrect response; correct one remembered
 * 1 - Incorrect response; correct one seemed easy to recall
 * 0 - Complete blackout
 */

class SpacedRepetition {
  /**
   * Calculate next review interval and easiness factor
   * @param {number} quality - Quality of response (0-5)
   * @param {number} repetitions - Number of correct responses in a row
   * @param {number} easinessFactor - Current easiness factor (default 2.5)
   * @param {number} interval - Current interval in days (default 0)
   * @returns {Object} { interval, repetitions, easinessFactor, nextReview }
   */
  static calculate(quality, repetitions = 0, easinessFactor = 2.5, interval = 0) {
    let newEF = easinessFactor;
    let newRepetitions = repetitions;
    let newInterval = interval;

    // Update easiness factor
    newEF = easinessFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));

    // Minimum EF is 1.3
    if (newEF < 1.3) {
      newEF = 1.3;
    }

    // If quality < 3, reset repetitions and interval
    if (quality < 3) {
      newRepetitions = 0;
      newInterval = 0;
    } else {
      newRepetitions = repetitions + 1;

      // Calculate interval based on repetitions
      if (newRepetitions === 1) {
        newInterval = 1; // 1 day
      } else if (newRepetitions === 2) {
        newInterval = 6; // 6 days
      } else {
        newInterval = Math.round(interval * newEF);
      }
    }

    // Calculate next review date
    const nextReview = new Date();
    nextReview.setDate(nextReview.getDate() + newInterval);

    return {
      interval: newInterval,
      repetitions: newRepetitions,
      easinessFactor: parseFloat(newEF.toFixed(2)),
      nextReview: nextReview.toISOString()
    };
  }

  /**
   * Get cards due for review
   * @param {Array} cards - Array of card objects with nextReview date
   * @returns {Array} Cards due for review
   */
  static getDueCards(cards) {
    const now = new Date();
    return cards.filter(card => {
      if (!card.next_review) return true; // New cards
      const nextReview = new Date(card.next_review);
      return nextReview <= now;
    });
  }

  /**
   * Convert quality button (Easy/Good/Hard/Again) to SM-2 quality
   * @param {string} button - Button pressed
   * @returns {number} Quality rating (0-5)
   */
  static buttonToQuality(button) {
    const mapping = {
      'again': 0,    // Complete fail
      'hard': 2,     // Incorrect but remembered
      'good': 4,     // Correct with hesitation
      'easy': 5      // Perfect
    };
    return mapping[button.toLowerCase()] || 3;
  }

  /**
   * Get interval display string
   * @param {number} days - Interval in days
   * @returns {string} Human-readable interval
   */
  static getIntervalDisplay(days) {
    if (days === 0) return 'Learning';
    if (days < 1) return '< 1 day';
    if (days === 1) return '1 day';
    if (days < 30) return `${days} days`;
    if (days < 365) {
      const months = Math.round(days / 30);
      return `${months} month${months > 1 ? 's' : ''}`;
    }
    const years = Math.round(days / 365);
    return `${years} year${years > 1 ? 's' : ''}`;
  }

  /**
   * Get recommended study session size
   * @param {number} totalCards - Total cards in deck
   * @param {number} dueCards - Cards due for review
   * @returns {number} Recommended session size
   */
  static getRecommendedSessionSize(totalCards, dueCards) {
    // Recommended: 20-30 cards per session
    const min = 20;
    const max = 30;
    
    if (dueCards <= min) return dueCards;
    if (dueCards >= max) return max;
    return dueCards;
  }
}

module.exports = SpacedRepetition;

