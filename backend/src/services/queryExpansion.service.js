/**
 * CuraLink — Query Expansion Service
 * Expands user queries with medical synonyms for better API search coverage.
 */

/**
 * Hardcoded medical synonym map for common conditions.
 * In production, this would be backed by a medical ontology (MeSH, SNOMED).
 */
const SYNONYMS = {
    'parkinson': ["parkinson's disease", 'PD', 'parkinsonian'],
    'alzheimer': ["alzheimer's disease", 'AD', 'dementia'],
    'diabetes': ['diabetes mellitus', 'T2DM', 'T1DM', 'hyperglycemia'],
    'cancer': ['oncology', 'carcinoma', 'tumor', 'malignancy'],
    'heart disease': ['cardiovascular disease', 'CVD', 'coronary artery disease'],
    'lung cancer': ['pulmonary carcinoma', 'NSCLC', 'SCLC'],
    'depression': ['major depressive disorder', 'MDD', 'clinical depression'],
    'hypertension': ['high blood pressure', 'HTN', 'arterial hypertension'],
    'arthritis': ['rheumatoid arthritis', 'RA', 'osteoarthritis'],
    'stroke': ['cerebrovascular accident', 'CVA', 'ischemic stroke'],
};

/**
 * Expand a medical query with synonyms and combined terms.
 * @param {Object} params
 * @param {string} params.disease — the condition/disease
 * @param {string} params.intent  — what the user wants (treatment, symptoms, etc.)
 * @param {string} [params.location] — optional geographic filter
 * @returns {Object} { primaryQuery, expandedQuery, searchTerms }
 */
function expandQuery({ disease = '', intent = '', location = '' }) {
    const diseaseLower = disease.toLowerCase().trim();
    const intentTrimmed = intent.trim();

    // Primary query: disease + intent
    const primaryQuery = [disease, intentTrimmed].filter(Boolean).join(' ');

    // Find matching synonyms
    const matchedSynonyms = [];
    for (const [key, synonyms] of Object.entries(SYNONYMS)) {
        if (diseaseLower.includes(key)) {
            matchedSynonyms.push(...synonyms);
        }
    }

    // Build expanded query: primary + first synonym (if any)
    const expandedParts = [primaryQuery];
    if (matchedSynonyms.length > 0) {
        expandedParts.push(matchedSynonyms[0]);
    }
    const expandedQuery = expandedParts.join(' OR ');

    // Build search terms array for multi-API usage
    const searchTerms = [primaryQuery, ...matchedSynonyms].filter(Boolean);
    if (location) {
        searchTerms.push(`${disease} ${location}`);
    }

    return {
        primaryQuery,
        expandedQuery,
        searchTerms,
    };
}

module.exports = { expandQuery };
