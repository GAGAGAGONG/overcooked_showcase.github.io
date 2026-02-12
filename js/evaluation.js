/**
 * Exhibition Evaluation System
 * Handles storage and retrieval of evaluation stats using localStorage.
 */

const STORAGE_KEY = 'overcooked_exhibition_stats';

// Default initial state
const initialState = {
    visitors: 0,
    totalEventRating: 0,
    totalEnjoymentRating: 0,
    ratingCount: 0,
    comments: []
};

/**
 * Get current stats from localStorage or return defaults
 */
function getStats() {
    const data = localStorage.getItem(STORAGE_KEY);
    if (data) {
        const stats = JSON.parse(data);
        // Ensure comments array exists if loading old data
        if (!stats.comments) stats.comments = [];
        return stats;
    }
    return { ...initialState };
}

/**
 * Save stats to localStorage
 * @param {Object} stats 
 */
function saveStats(stats) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
}

/**
 * Submit a new evaluation
 * @param {number} eventRating - 1 to 5
 * @param {number} enjoymentRating - 1 to 5
 * @param {string} comment - Optional comment
 */
function submitEvaluation(eventRating, enjoymentRating, comment) {
    const stats = getStats();

    stats.visitors += 1;
    stats.totalEventRating += parseFloat(eventRating);
    stats.totalEnjoymentRating += parseFloat(enjoymentRating);
    stats.ratingCount += 1;

    if (comment && comment.trim() !== "") {
        stats.comments.push(comment.trim());
    }

    saveStats(stats);
    return stats;
}

/**
 * Get recent comments
 * @param {number} limit 
 */
function getRecentComments(limit = 6) {
    const stats = getStats();
    // Return last N comments
    return stats.comments.slice(-limit).reverse();
}

/**
 * Calculate averages for display
 */
function getDisplayStats() {
    const stats = getStats();
    const count = stats.ratingCount || 1; // Prevent division by zero

    return {
        visitors: stats.visitors,
        avgEventRating: (stats.totalEventRating / count).toFixed(1),
        avgEnjoyment: (stats.totalEnjoymentRating / count).toFixed(1)
    };
}

/**
 * Reset all stats
 */
function resetStats() {
    localStorage.removeItem(STORAGE_KEY);
    return { ...initialState };
}

// Ensure function availability globally
window.ExhibitionEval = {
    submitEvaluation,
    getDisplayStats,
    getRecentComments,
    resetStats
};
