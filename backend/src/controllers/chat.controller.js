/**
 * CuraLink — Chat Controller
 * Main orchestrator: validates input, calls all services in parallel,
 * merges + ranks results, calls LLM, saves to MongoDB.
 */

const Conversation = require('../models/Conversation');
const pubmedService = require('../services/pubmed.service');
const openAlexService = require('../services/openalex.service');
const clinicalTrialsService = require('../services/clinicaltrials.service');
const llmService = require('../services/llm.service');
const { expandQuery } = require('../services/queryExpansion.service');
const {
    generateSessionId,
    deduplicateByTitle,
    rankPublications,
    buildSourceAttribution,
} = require('../utils/helpers');
const CONSTANTS = require('../config/constants');

/** Validate sessionId is a safe UUID format */
const UUID_REGEX = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
function isValidSessionId(id) { return typeof id === 'string' && UUID_REGEX.test(id); }

/** Strip HTML tags to prevent stored XSS */
const sanitize = (str) => typeof str === 'string' ? str.replace(/<[^>]*>/g, '') : '';

/**
 * POST /api/chat/message
 * Accepts a user message, fetches research, generates LLM response.
 */
async function sendMessage(req, res) {
    try {
        const { message, disease, intent, location } = req.body;
        let { sessionId } = req.body;

        // Generate session ID if not provided
        if (!sessionId) {
            sessionId = generateSessionId();
        }

        // ─── Load or Create Conversation ─────────────────────
        let conversation = await Conversation.findOne({ sessionId });
        if (!conversation) {
            conversation = new Conversation({ sessionId, messages: [], context: {} });
        }

        // ─── Resolve Context ─────────────────────────────────
        const resolvedDisease = disease || conversation.context?.disease || '';
        const resolvedIntent = intent || message || conversation.context?.intent || '';
        const resolvedLocation = location || conversation.context?.location || '';

        if (!resolvedDisease && !resolvedIntent) {
            return res.status(400).json({
                success: false,
                error: 'Please provide a disease/condition or describe your medical query.',
            });
        }

        // ─── Expand Query ────────────────────────────────────
        const expanded = expandQuery({
            disease: resolvedDisease,
            intent: resolvedIntent,
            location: resolvedLocation,
        });

        // ─── Fetch from ALL 3 APIs in Parallel ───────────────
        const [pubmedResult, openAlexResult, trialsResult] = await Promise.allSettled([
            pubmedService.fetchPublications(expanded.primaryQuery, resolvedDisease),
            openAlexService.fetchPublications(expanded.primaryQuery, resolvedDisease),
            clinicalTrialsService.fetchTrials(resolvedDisease, resolvedIntent),
        ]);

        const pubmedPubs = pubmedResult.status === 'fulfilled' ? pubmedResult.value : [];
        const openAlexPubs = openAlexResult.status === 'fulfilled' ? openAlexResult.value : [];
        const clinicalTrials = trialsResult.status === 'fulfilled' ? trialsResult.value : [];

        // ─── Merge + Deduplicate + Rank ──────────────────────
        const allPublications = [...pubmedPubs, ...openAlexPubs];
        const deduped = deduplicateByTitle(allPublications);
        const ranked = rankPublications(deduped);
        const topPublications = ranked.slice(0, CONSTANTS.MERGED_PUBLICATIONS_LIMIT);

        // ─── Generate LLM Response ───────────────────────────
        const llmText = await llmService.generateResponse({
            disease: resolvedDisease,
            intent: resolvedIntent,
            location: resolvedLocation,
            publications: topPublications,
            clinicalTrials,
            conversationHistory: conversation.messages,
        });

        // ─── Build Sources ───────────────────────────────────
        const sources = topPublications.map((p) => buildSourceAttribution(p));

        // ─── Save to MongoDB ─────────────────────────────────
        conversation.messages.push({
            role: 'user',
            content: sanitize(message),
            timestamp: new Date(),
        });
        conversation.messages.push({
            role: 'assistant',
            content: llmText,
            timestamp: new Date(),
        });

        // Keep conversation history bounded
        if (conversation.messages.length > CONSTANTS.MAX_HISTORY_MESSAGES * 2) {
            conversation.messages = conversation.messages.slice(-CONSTANTS.MAX_HISTORY_MESSAGES * 2);
        }

        // Update context
        conversation.context = {
            disease: resolvedDisease || conversation.context?.disease || '',
            intent: resolvedIntent || conversation.context?.intent || '',
            location: resolvedLocation || conversation.context?.location || '',
        };

        await conversation.save();

        // ─── Return Response ─────────────────────────────────
        return res.status(200).json({
            success: true,
            sessionId,
            response: {
                text: llmText,
                publications: topPublications,
                clinicalTrials,
                queryExpanded: expanded.expandedQuery,
                sources,
            },
        });
    } catch (error) {
        console.error('[ChatController] sendMessage error:', error.message);
        return res.status(500).json({
            success: false,
            error: 'Failed to process your request. Please try again.',
        });
    }
}

/**
 * GET /api/chat/history/:sessionId
 * Fetches conversation history for a session.
 */
async function getHistory(req, res) {
    try {
        const { sessionId } = req.params;
        if (!sessionId || !isValidSessionId(sessionId)) {
            return res.status(400).json({ success: false, error: 'Invalid sessionId format.' });
        }

        const conversation = await Conversation.findOne({ sessionId });
        if (!conversation) {
            return res.status(404).json({ success: false, error: 'Conversation not found.' });
        }

        return res.status(200).json({
            success: true,
            sessionId,
            messages: conversation.messages,
            context: conversation.context,
        });
    } catch (error) {
        console.error('[ChatController] getHistory error:', error.message);
        return res.status(500).json({ success: false, error: 'Failed to fetch history.' });
    }
}

/**
 * DELETE /api/chat/history/:sessionId
 * Deletes conversation history for a session.
 */
async function clearHistory(req, res) {
    try {
        const { sessionId } = req.params;
        if (!sessionId || !isValidSessionId(sessionId)) {
            return res.status(400).json({ success: false, error: 'Invalid sessionId format.' });
        }

        const result = await Conversation.deleteOne({ sessionId });
        if (result.deletedCount === 0) {
            return res.status(404).json({ success: false, error: 'Conversation not found.' });
        }

        return res.status(200).json({
            success: true,
            message: 'Conversation history cleared.',
        });
    } catch (error) {
        console.error('[ChatController] clearHistory error:', error.message);
        return res.status(500).json({ success: false, error: 'Failed to clear history.' });
    }
}

module.exports = { sendMessage, getHistory, clearHistory };
