/**
 * CuraLink — ClinicalTrials.gov Service
 * Fetches active/recruiting clinical trials from ClinicalTrials.gov API v2.
 */

const axios = require('axios');
const CONSTANTS = require('../config/constants');

const BASE_URL = process.env.CLINICALTRIALS_BASE_URL || 'https://clinicaltrials.gov/api/v2';

/**
 * Fetch clinical trials for a disease and intent.
 * @param {string} disease
 * @param {string} intent
 * @returns {Promise<Array>} formatted trial objects
 */
async function fetchTrials(disease, intent) {
    try {
        const url = `${BASE_URL}/studies`;

        const response = await axios.get(url, {
            timeout: CONSTANTS.API_TIMEOUT,
            params: {
                'query.cond': disease,
                'query.term': intent,
                'filter.overallStatus': 'RECRUITING,ACTIVE_NOT_RECRUITING',
                pageSize: CONSTANTS.CLINICALTRIALS_PAGE_SIZE,
                format: 'json',
            },
        });

        const studies = response.data?.studies;
        if (!Array.isArray(studies) || studies.length === 0) {
            return [];
        }

        const trials = studies
            .map((study) => {
                try {
                    const protocol = study?.protocolSection;
                    if (!protocol) return null;

                    const idModule = protocol?.identificationModule;
                    const statusModule = protocol?.statusModule;
                    const eligModule = protocol?.eligibilityModule;
                    const contactsModule = protocol?.contactsLocationsModule;

                    // Title
                    const title = idModule?.briefTitle || idModule?.officialTitle || 'Untitled Trial';

                    // NCT ID
                    const nctId = idModule?.nctId || '';

                    // Status
                    const status = statusModule?.overallStatus || 'UNKNOWN';

                    // Eligibility (truncate — can be very long)
                    const eligibility = truncateEligibility(eligModule?.eligibilityCriteria);

                    // Location — first location
                    const locations = contactsModule?.locations;
                    const firstLocation = Array.isArray(locations) ? locations[0] : null;
                    const locationStr = formatLocation(firstLocation);

                    // Contact — central contacts
                    const centralContacts = contactsModule?.centralContacts;
                    const firstContact = Array.isArray(centralContacts) ? centralContacts[0] : null;
                    const contactStr = formatContact(firstContact);

                    return {
                        title,
                        status,
                        eligibility,
                        location: locationStr,
                        contact: contactStr,
                        url: `https://clinicaltrials.gov/study/${nctId}`,
                    };
                } catch (err) {
                    return null;
                }
            })
            .filter(Boolean);

        return trials.slice(0, CONSTANTS.CLINICALTRIALS_RETURN_LIMIT);
    } catch (error) {
        console.error('[ClinicalTrials] Fetch failed:', error.message);
        return [];
    }
}

/**
 * Truncate eligibility criteria to a reasonable length.
 * @param {string|undefined} criteria
 * @returns {string}
 */
function truncateEligibility(criteria) {
    if (!criteria || typeof criteria !== 'string') return 'Not specified';
    if (criteria.length <= 300) return criteria;
    return criteria.substring(0, 297) + '...';
}

/**
 * Format a ClinicalTrials location object.
 * @param {Object|null} location
 * @returns {string}
 */
function formatLocation(location) {
    if (!location) return 'Location not specified';
    const parts = [
        location?.city,
        location?.state,
        location?.country,
    ].filter(Boolean);
    return parts.length > 0 ? parts.join(', ') : 'Location not specified';
}

/**
 * Format a ClinicalTrials contact object.
 * @param {Object|null} contact
 * @returns {string}
 */
function formatContact(contact) {
    if (!contact) return 'Contact not available';
    const name = contact?.name || 'Unknown';
    const email = contact?.email || '';
    return email ? `${name} — ${email}` : name;
}

module.exports = { fetchTrials };
