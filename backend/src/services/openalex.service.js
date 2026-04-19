/**
 * CuraLink — OpenAlex Service
 * Fetches research publications from the OpenAlex API.
 */

const axios = require('axios');
const CONSTANTS = require('../config/constants');

const BASE_URL = process.env.OPENALEX_BASE_URL || 'https://api.openalex.org';

/** Strip HTML tags and decode common entities */
const stripHtml = (str) => {
    if (!str) return '';
    return str
        .replace(/<[^>]*>/g, '')
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'")
        .replace(/&rsquo;/g, "'")
        .replace(/&lsquo;/g, "'")
        .replace(/&rdquo;/g, '"')
        .replace(/&ldquo;/g, '"')
        .replace(/&nbsp;/g, ' ');
};

/**
 * Fetch publications from OpenAlex for a given query and disease.
 * @param {string} query — expanded search query
 * @param {string} disease — primary disease term
 * @returns {Promise<Array>} formatted publication objects
 */
async function fetchPublications(query, disease) {
    try {
        const searchQuery = `${disease} ${query}`.trim();
        const url = `${BASE_URL}/works`;

        const response = await axios.get(url, {
            timeout: CONSTANTS.API_TIMEOUT,
            params: {
                search: searchQuery,
                'per-page': CONSTANTS.OPENALEX_SEARCH_LIMIT,
                page: 1,
                sort: 'relevance_score:desc',
                filter: `from_publication_date:${CONSTANTS.OPENALEX_MIN_DATE}`,
            },
            headers: {
                'User-Agent': 'CuraLink/1.0 (mailto:curalink@example.com)',
            },
        });

        const results = response.data?.results;
        if (!Array.isArray(results) || results.length === 0) {
            return [];
        }

        const publications = results
            .map((work) => {
                try {
                    const title = work?.title || work?.display_name || 'Untitled';

                    // Abstract: OpenAlex uses inverted index — reconstruct or use display_name
                    let abstract = reconstructAbstract(work?.abstract_inverted_index);
                    if (!abstract) {
                        abstract = work?.display_name || 'No abstract available.';
                    }

                    // Authors
                    const authors = (work?.authorships || [])
                        .map((a) => a?.author?.display_name)
                        .filter(Boolean)
                        .slice(0, 5);

                    // Year
                    const year = work?.publication_year || null;

                    // DOI-based URL
                    const doi = work?.doi || '';
                    const url = doi || work?.id || '';

                    return {
                        title: stripHtml(title),
                        abstract: stripHtml(abstract),
                        authors,
                        year,
                        source: 'OpenAlex',
                        url,
                        relevanceScore: work?.relevance_score || 0,
                    };
                } catch (err) {
                    return null;
                }
            })
            .filter(Boolean);

        // Sort by relevance score descending
        publications.sort((a, b) => (b.relevanceScore || 0) - (a.relevanceScore || 0));

        return publications.slice(0, CONSTANTS.OPENALEX_RETURN_LIMIT);
    } catch (error) {
        console.error('[OpenAlex] Fetch failed:', error.message);
        return [];
    }
}

/**
 * Reconstruct abstract from OpenAlex inverted index format.
 * OpenAlex stores abstracts as { word: [positions] }.
 * @param {Object|null} invertedIndex
 * @returns {string|null}
 */
function reconstructAbstract(invertedIndex) {
    if (!invertedIndex || typeof invertedIndex !== 'object') return null;

    try {
        const words = [];
        for (const [word, positions] of Object.entries(invertedIndex)) {
            if (Array.isArray(positions)) {
                for (const pos of positions) {
                    words[pos] = word;
                }
            }
        }
        const text = words.filter(Boolean).join(' ');
        return text.length > 0 ? text : null;
    } catch (err) {
        return null;
    }
}

module.exports = { fetchPublications };
