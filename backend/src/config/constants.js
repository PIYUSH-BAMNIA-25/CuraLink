/**
 * CuraLink Backend — Configuration Constants
 * Centralized configuration for timeouts, limits, model parameters.
 */

const CONSTANTS = {
    // ─── API Timeouts (ms) ──────────────────────────────────
    API_TIMEOUT: 10000,
    LLM_TIMEOUT: 30000,
    LLM_RETRY_DELAY: 20000,

    // ─── Result Limits ──────────────────────────────────────
    PUBMED_SEARCH_LIMIT: 50,
    PUBMED_RETURN_LIMIT: 8,
    OPENALEX_SEARCH_LIMIT: 50,
    OPENALEX_RETURN_LIMIT: 8,
    CLINICALTRIALS_PAGE_SIZE: 20,
    CLINICALTRIALS_RETURN_LIMIT: 5,
    MERGED_PUBLICATIONS_LIMIT: 8,

    // ─── LLM Parameters ────────────────────────────────────
    LLM_MAX_NEW_TOKENS: 1024,
    LLM_TEMPERATURE: 0.7,
    LLM_TOP_P: 0.9,
    LLM_REPETITION_PENALTY: 1.15,

    // ─── Conversation ───────────────────────────────────────
    MAX_HISTORY_MESSAGES: 10,
    MAX_MESSAGE_LENGTH: 500,
    MAX_DISEASE_LENGTH: 100,
    MAX_INTENT_LENGTH: 200,

    // ─── Source Credibility Scores ──────────────────────────
    SOURCE_SCORES: {
        'PubMed': 10,
        'OpenAlex': 7,
        'ClinicalTrials': 8,
    },

    // ─── OpenAlex Date Filter ──────────────────────────────
    OPENALEX_MIN_DATE: '2018-01-01',

    // ─── Deduplication ─────────────────────────────────────
    TITLE_SIMILARITY_THRESHOLD: 0.85,
};

module.exports = CONSTANTS;
