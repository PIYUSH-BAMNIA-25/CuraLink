/**
 * CuraLink — LLM Service
 * Calls HuggingFace Inference API with Mistral-7B-Instruct to synthesize
 * structured medical research responses.
 */

const axios = require('axios');
const CONSTANTS = require('../config/constants');
const { truncateText, formatAuthors } = require('../utils/helpers');

const HF_TOKEN = process.env.HUGGINGFACE_API_TOKEN;
const HF_MODEL = process.env.HUGGINGFACE_MODEL || 'mistralai/Mistral-7B-Instruct-v0.2';
const HF_API_URL = `https://api-inference.huggingface.co/models/HuggingFaceH4/zephyr-7b-beta`;

/**
 * Generate a structured medical research response using the LLM.
 * @param {Object} params
 * @param {string} params.disease
 * @param {string} params.intent
 * @param {string} params.location
 * @param {Array}  params.publications — merged + ranked publications
 * @param {Array}  params.clinicalTrials — formatted trials
 * @param {Array}  params.conversationHistory — previous messages
 * @returns {Promise<string>} LLM-generated response text
 */
async function generateResponse({ disease, intent, location, publications, clinicalTrials, conversationHistory }) {
    try {
        const prompt = buildPrompt({ disease, intent, location, publications, clinicalTrials, conversationHistory });

        const response = await callHuggingFace(prompt);
        return response;
    } catch (error) {
        console.error('[LLM] Generation failed:', error.message);
        return buildFallbackResponse({ disease, publications, clinicalTrials });
    }
}

/**
 * Call HuggingFace Inference API. Retries once on 503 (model loading).
 * @param {string} prompt
 * @returns {Promise<string>}
 */
async function callHuggingFace(prompt) {
    const payload = {
        inputs: prompt,
        parameters: {
            max_new_tokens: CONSTANTS.LLM_MAX_NEW_TOKENS,
            temperature: CONSTANTS.LLM_TEMPERATURE,
            top_p: CONSTANTS.LLM_TOP_P,
            repetition_penalty: CONSTANTS.LLM_REPETITION_PENALTY,
            return_full_text: false,
        },
    };

    const headers = {
        Authorization: `Bearer ${HF_TOKEN}`,
        'Content-Type': 'application/json',
    };

    try {
        const response = await axios.post(HF_API_URL, payload, {
            headers,
            timeout: CONSTANTS.LLM_TIMEOUT,
        });

        return extractGeneratedText(response.data);
    } catch (error) {
        // 503 = model loading → wait and retry once
        if (error.response?.status === 503) {
            console.error('[LLM] Model loading, retrying in 20s...');
            await sleep(CONSTANTS.LLM_RETRY_DELAY);

            const retryResponse = await axios.post(HF_API_URL, payload, {
                headers,
                timeout: CONSTANTS.LLM_TIMEOUT,
            });

            return extractGeneratedText(retryResponse.data);
        }

        throw error;
    }
}

/**
 * Extract generated text from HuggingFace response.
 * Response can be an array or object.
 * @param {*} data
 * @returns {string}
 */
function extractGeneratedText(data) {
    if (Array.isArray(data) && data.length > 0) {
        return data[0]?.generated_text || '';
    }
    if (data?.generated_text) {
        return data.generated_text;
    }
    if (typeof data === 'string') {
        return data;
    }
    return '';
}

/**
 * Build the Mistral [INST] prompt with all research context.
 */
function buildPrompt({ disease, intent, location, publications, clinicalTrials, conversationHistory }) {
    const pubSummary = (publications || [])
        .slice(0, 6)
        .map((p, i) => {
            const authors = formatAuthors(p.authors);
            return `${i + 1}. "${truncateText(p.title, 120)}" (${authors}, ${p.year || 'n.d.'}) — ${truncateText(p.abstract, 200)}`;
        })
        .join('\n');

    const trialSummary = (clinicalTrials || [])
        .slice(0, 5)
        .map((t, i) => {
            return `${i + 1}. "${t.title}" — Status: ${t.status} — Location: ${t.location}`;
        })
        .join('\n');

    const history = (conversationHistory || [])
        .slice(-CONSTANTS.MAX_HISTORY_MESSAGES)
        .map((m) => `${m.role}: ${truncateText(m.content, 150)}`)
        .join('\n');

    return `[INST] You are CuraLink, an expert AI medical research assistant. 
Analyze the following medical research data and provide a structured, accurate, evidence-based response.

Patient Context:
- Disease/Condition: ${disease || 'Not specified'}
- Query: ${intent || 'General information'}
- Location: ${location || 'Not specified'}

Research Publications Found:
${pubSummary || 'No publications found.'}

Clinical Trials Found:
${trialSummary || 'No clinical trials found.'}

Conversation History:
${history || 'No previous conversation.'}

Provide a comprehensive structured response with:
1. **Condition Overview** - Brief, accurate overview
2. **Key Research Insights** - What the papers say about treatment/research
3. **Clinical Trial Opportunities** - Relevant trials for this patient
4. **Recommendations** - Evidence-based suggestions
5. **Important Disclaimer** - Always include medical disclaimer

Be specific, cite the sources, avoid hallucination. Base everything only on the provided research data.
[/INST]`;
}

/**
 * Build a fallback response when LLM is unavailable.
 * Uses raw API data to provide a structured (non-synthesized) answer.
 */
function buildFallbackResponse({ disease, publications, clinicalTrials }) {
    const parts = [];
    parts.push(`## Research Summary: ${disease || 'Your Query'}\n`);

    if (publications?.length > 0) {
        parts.push('### Key Publications\n');
        publications.slice(0, 5).forEach((p, i) => {
            const authors = formatAuthors(p.authors);
            parts.push(`**${i + 1}. ${p.title}** (${p.year || 'n.d.'}) — ${authors}`);
            parts.push(`${truncateText(p.abstract, 200)}`);
            parts.push(`[Read full paper](${p.url})\n`);
        });
    } else {
        parts.push('No publications found for this query.\n');
    }

    if (clinicalTrials?.length > 0) {
        parts.push('### Active Clinical Trials\n');
        clinicalTrials.slice(0, 5).forEach((t, i) => {
            parts.push(`**${i + 1}. ${t.title}**`);
            parts.push(`- Status: ${t.status}`);
            if (t.location && t.location !== 'Location not specified') parts.push(`- Location: ${t.location}`);
            if (t.contact && t.contact !== 'Contact not available') parts.push(`- Contact: ${t.contact}`);
            parts.push(`[View trial details](${t.url})\n`);
        });
    }

    parts.push('---\n');
    parts.push('**Disclaimer:** This information is for research purposes only. Always consult a qualified healthcare professional before making medical decisions.');

    return parts.join('\n');
}

/**
 * @param {number} ms
 */
function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

module.exports = { generateResponse };
