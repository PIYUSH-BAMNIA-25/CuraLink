/**
 * CuraLink — Utility Helpers
 * Pure utility functions used across services and controllers.
 */

const crypto = require('crypto');
const CONSTANTS = require('../config/constants');

/**
 * Generate a unique session ID using crypto.randomUUID().
 * @returns {string} UUID v4
 */
function generateSessionId() {
    return crypto.randomUUID();
}

/**
 * Deduplicate publications by title similarity.
 * Uses normalized Levenshtein-like comparison on lowercased titles.
 * @param {Array} publications
 * @returns {Array} deduplicated publications
 */
function deduplicateByTitle(publications) {
    if (!Array.isArray(publications) || publications.length === 0) return [];

    const seen = [];
    return publications.filter((pub) => {
        if (!pub?.title) return false;
        const normalizedTitle = pub.title.toLowerCase().trim();

        const isDuplicate = seen.some((seenTitle) => {
            return titleSimilarity(normalizedTitle, seenTitle) >= CONSTANTS.TITLE_SIMILARITY_THRESHOLD;
        });

        if (!isDuplicate) {
            seen.push(normalizedTitle);
            return true;
        }
        return false;
    });
}

/**
 * Compute simple Jaccard similarity between two title strings.
 * @param {string} a
 * @param {string} b
 * @returns {number} 0–1 similarity score
 */
function titleSimilarity(a, b) {
    const wordsA = new Set(a.split(/\s+/).filter(Boolean));
    const wordsB = new Set(b.split(/\s+/).filter(Boolean));
    if (wordsA.size === 0 && wordsB.size === 0) return 1;
    if (wordsA.size === 0 || wordsB.size === 0) return 0;

    let intersection = 0;
    for (const word of wordsA) {
        if (wordsB.has(word)) intersection++;
    }
    const union = new Set([...wordsA, ...wordsB]).size;
    return union === 0 ? 0 : intersection / union;
}

/**
 * Rank publications by recency + source credibility.
 * @param {Array} publications
 * @returns {Array} sorted publications (best first)
 */
function rankPublications(publications) {
    if (!Array.isArray(publications)) return [];

    const currentYear = new Date().getFullYear();

    return [...publications].sort((a, b) => {
        const yearA = a.year || 2000;
        const yearB = b.year || 2000;
        const sourceScoreA = CONSTANTS.SOURCE_SCORES[a.source] || 5;
        const sourceScoreB = CONSTANTS.SOURCE_SCORES[b.source] || 5;

        // Combined score: recency (0-10 range) + source credibility
        const recencyA = Math.min(10, Math.max(0, yearA - (currentYear - 10)));
        const recencyB = Math.min(10, Math.max(0, yearB - (currentYear - 10)));
        const scoreA = recencyA + sourceScoreA;
        const scoreB = recencyB + sourceScoreB;

        return scoreB - scoreA; // descending
    });
}

/**
 * Safely truncate text to a maximum length.
 * @param {string} text
 * @param {number} maxLength
 * @returns {string}
 */
function truncateText(text, maxLength = 500) {
    if (!text || typeof text !== 'string') return '';
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength - 3) + '...';
}

/**
 * Format an authors array into a readable string.
 * @param {Array} authorsArray
 * @returns {string}
 */
function formatAuthors(authorsArray) {
    if (!Array.isArray(authorsArray) || authorsArray.length === 0) return 'Unknown Authors';
    if (authorsArray.length <= 3) return authorsArray.join(', ');
    return authorsArray.slice(0, 3).join(', ') + ' et al.';
}

/**
 * Build a citation string for a publication.
 * @param {Object} publication
 * @returns {string}
 */
function buildSourceAttribution(publication) {
    if (!publication) return '';
    const authors = formatAuthors(publication.authors);
    const year = publication.year || 'n.d.';
    const title = truncateText(publication.title, 100);
    const source = publication.source || 'Unknown';
    return `${authors} (${year}). "${title}" — ${source}`;
}

module.exports = {
    generateSessionId,
    deduplicateByTitle,
    rankPublications,
    truncateText,
    formatAuthors,
    buildSourceAttribution,
};
