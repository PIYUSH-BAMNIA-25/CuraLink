/**
 * CuraLink — PubMed Service
 * Fetches medical publications from NCBI PubMed E-utilities API.
 *
 * Flow: esearch (get IDs) → efetch (get XML details) → parse → return
 */

const axios = require('axios');
const { parseStringPromise } = require('xml2js');
const CONSTANTS = require('../config/constants');

const BASE_URL = process.env.PUBMED_BASE_URL || 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils';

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
 * Fetch publications from PubMed for a given query and disease.
 * @param {string} query — expanded search query
 * @param {string} disease — primary disease term
 * @returns {Promise<Array>} formatted publication objects
 */
async function fetchPublications(query, disease) {
    try {
        // Step 1: Search for PubMed IDs
        const searchTerm = `${query} AND ${disease}`.trim();
        const searchUrl = `${BASE_URL}/esearch.fcgi`;
        const searchResponse = await axios.get(searchUrl, {
            timeout: CONSTANTS.API_TIMEOUT,
            params: {
                db: 'pubmed',
                term: searchTerm,
                retmax: CONSTANTS.PUBMED_SEARCH_LIMIT,
                sort: 'pub+date',
                retmode: 'json',
            },
        });

        const idList = searchResponse.data?.esearchresult?.idlist;
        if (!Array.isArray(idList) || idList.length === 0) {
            return [];
        }

        // Step 2: Fetch details in XML
        const ids = idList.slice(0, CONSTANTS.PUBMED_SEARCH_LIMIT).join(',');
        const fetchUrl = `${BASE_URL}/efetch.fcgi`;
        const fetchResponse = await axios.get(fetchUrl, {
            timeout: CONSTANTS.API_TIMEOUT,
            params: {
                db: 'pubmed',
                id: ids,
                retmode: 'xml',
            },
            responseType: 'text',
        });

        // Step 3: Parse XML
        const parsed = await parseStringPromise(fetchResponse.data, {
            explicitArray: false,
            ignoreAttrs: false,
        });

        const articles = extractArticles(parsed);
        return articles.slice(0, CONSTANTS.PUBMED_RETURN_LIMIT);
    } catch (error) {
        console.error('[PubMed] Fetch failed:', error.message);
        return [];
    }
}

/**
 * Extract structured article data from parsed PubMed XML.
 * @param {Object} parsed — xml2js parsed object
 * @returns {Array}
 */
function extractArticles(parsed) {
    try {
        let articles = parsed?.PubmedArticleSet?.PubmedArticle;
        if (!articles) return [];

        // xml2js may return a single object instead of an array
        if (!Array.isArray(articles)) {
            articles = [articles];
        }

        return articles.map((article) => {
            try {
                const medlineCitation = article?.MedlineCitation;
                const articleData = medlineCitation?.Article;
                const pmid = medlineCitation?.PMID?._ || medlineCitation?.PMID || '';

                // Title
                const title = articleData?.ArticleTitle || 'Untitled';

                // Abstract — can be structured (multiple AbstractText) or simple
                let abstract = '';
                const abstractData = articleData?.Abstract?.AbstractText;
                if (typeof abstractData === 'string') {
                    abstract = abstractData;
                } else if (Array.isArray(abstractData)) {
                    abstract = abstractData
                        .map((part) => (typeof part === 'string' ? part : part?._ || ''))
                        .join(' ');
                } else if (abstractData?._) {
                    abstract = abstractData._;
                }

                // Authors
                const authorList = articleData?.AuthorList?.Author;
                const authors = extractAuthors(authorList);

                // Year
                const year = parseInt(
                    articleData?.Journal?.JournalIssue?.PubDate?.Year ||
                    articleData?.ArticleDate?.Year ||
                    '0',
                    10
                );

                return {
                    title: stripHtml(typeof title === 'string' ? title : (title?._ || 'Untitled')),
                    abstract: stripHtml(abstract) || 'No abstract available.',
                    authors,
                    year: year || null,
                    source: 'PubMed',
                    url: `https://pubmed.ncbi.nlm.nih.gov/${pmid}`,
                };
            } catch (err) {
                return null;
            }
        }).filter(Boolean);
    } catch (error) {
        console.error('[PubMed] XML extraction failed:', error.message);
        return [];
    }
}

/**
 * Extract author names from PubMed AuthorList.
 * @param {*} authorList
 * @returns {Array<string>}
 */
function extractAuthors(authorList) {
    if (!authorList) return [];
    const authors = Array.isArray(authorList) ? authorList : [authorList];
    return authors
        .map((a) => {
            const last = a?.LastName || '';
            const fore = a?.ForeName || a?.Initials || '';
            return [last, fore].filter(Boolean).join(' ');
        })
        .filter(Boolean)
        .slice(0, 5);
}

module.exports = { fetchPublications };
