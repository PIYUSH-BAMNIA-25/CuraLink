# CuraLink Backend — Documentation

## Architecture

```
┌─────────────┐    ┌──────────────────────────────────────────────────┐
│   Frontend   │    │                  Backend (Express 5)             │
│  (React +    │───▶│                                                  │
│   Vite)      │    │  ┌──────────┐   ┌─────────────────────────────┐ │
│              │◀───│  │  Routes   │──▶│     Chat Controller         │ │
└─────────────┘    │  │ (chat.    │   │  ┌───────────────────────┐  │ │
                   │  │  routes)  │   │  │ Promise.allSettled()  │  │ │
                   │  └──────────┘   │  │  ┌─────┐ ┌──────┐ ┌─┐│  │ │
                   │       │         │  │  │PubMed│ │OpenAl│ │C││  │ │
                   │       ▼         │  │  │  API │ │ex API│ │T││  │ │
                   │  ┌──────────┐   │  │  └──┬──┘ └──┬───┘ └┬┘│  │ │
                   │  │Validation│   │  │     └───┬───┘      │ │  │ │
                   │  │Middleware│   │  │         ▼          ▼ │  │ │
                   │  └──────────┘   │  │  ┌──────────────┐   │  │ │
                   │                 │  │  │ Dedup + Rank  │   │  │ │
                   │                 │  │  └──────┬───────┘   │  │ │
                   │                 │  │         ▼           │  │ │
                   │                 │  │  ┌──────────────┐   │  │ │
                   │                 │  │  │  LLM Service  │   │  │ │
                   │                 │  │  │ (HuggingFace) │   │  │ │
                   │                 │  │  └──────┬───────┘   │  │ │
                   │                 │  └─────────┼───────────┘  │ │
                   │                 │            ▼              │ │
                   │                 │    ┌──────────────┐       │ │
                   │                 │    │   MongoDB     │       │ │
                   │                 │    │ (Conversation)│       │ │
                   │                 │    └──────────────┘       │ │
                   │                 └──────────────────────────────┘
```

### Request Flow
1. Client sends `POST /api/chat/message` with `{ message, disease, intent, location }`
2. Validation middleware checks fields
3. Controller loads/creates conversation from MongoDB
4. Query expansion adds medical synonyms
5. **Three API calls fire in parallel** via `Promise.allSettled`
6. Results are merged, deduplicated by title similarity, ranked by recency + source credibility
7. Top publications + trials are sent to HuggingFace Mistral-7B
8. LLM synthesizes a structured response (or fallback if LLM is down)
9. Conversation is saved to MongoDB
10. Structured JSON response returned to client

---

## API Reference

### POST `/api/chat/message`
Send a medical query and receive AI-synthesized research.

**Request Body:**
```json
{
  "message": "What are the latest treatments?",
  "sessionId": "optional-uuid",
  "disease": "parkinson",
  "intent": "treatment options",
  "location": "New York"
}
```

| Field | Type | Required | Max Length |
|-------|------|----------|-----------|
| message | string | ✅ | 500 |
| sessionId | string | ❌ (auto-generated) | — |
| disease | string | ❌ | 100 |
| intent | string | ❌ | 200 |
| location | string | ❌ | — |

**Response (200):**
```json
{
  "success": true,
  "sessionId": "uuid-v4",
  "response": {
    "text": "## Condition Overview\n...",
    "publications": [
      {
        "title": "...",
        "abstract": "...",
        "authors": ["Author A", "Author B"],
        "year": 2024,
        "source": "PubMed",
        "url": "https://pubmed.ncbi.nlm.nih.gov/12345"
      }
    ],
    "clinicalTrials": [
      {
        "title": "...",
        "status": "RECRUITING",
        "eligibility": "...",
        "location": "New York, US",
        "contact": "Dr. Smith — smith@trial.org",
        "url": "https://clinicaltrials.gov/study/NCT0001"
      }
    ],
    "queryExpanded": "parkinson treatment options OR parkinson's disease",
    "sources": ["Author A, Author B (2024). \"Title...\" — PubMed"]
  }
}
```

**Error (400):** Validation failed  
**Error (500):** Server error

**curl:**
```bash
curl -X POST http://localhost:5000/api/chat/message \
  -H "Content-Type: application/json" \
  -d '{"message":"latest treatments","disease":"parkinson","intent":"treatment"}'
```

---

### GET `/api/chat/history/:sessionId`
Retrieve conversation history.

**Response (200):**
```json
{
  "success": true,
  "sessionId": "...",
  "messages": [
    { "role": "user", "content": "...", "timestamp": "..." },
    { "role": "assistant", "content": "...", "timestamp": "..." }
  ],
  "context": { "disease": "parkinson", "intent": "treatment", "location": "" }
}
```

**curl:**
```bash
curl http://localhost:5000/api/chat/history/your-session-id
```

---

### DELETE `/api/chat/history/:sessionId`
Clear conversation history.

**Response (200):**
```json
{ "success": true, "message": "Conversation history cleared." }
```

**curl:**
```bash
curl -X DELETE http://localhost:5000/api/chat/history/your-session-id
```

---

## Service Descriptions

| Service | Purpose |
|---------|---------|
| **pubmed.service.js** | Two-step PubMed fetch: esearch for IDs → efetch for XML details. Parses xml2js output handling both single-object and array responses, structured abstracts, and nested PMID objects. |
| **openalex.service.js** | Queries OpenAlex for research works, reconstructs abstracts from the inverted-index format, sorts by relevance score. Includes polite User-Agent header per API policy. |
| **clinicaltrials.service.js** | Fetches recruiting/active trials from ClinicalTrials.gov v2. Deeply optional-chains all nested protocol fields. Formats locations and contacts from deeply nested objects. |
| **llm.service.js** | Calls HuggingFace Inference API with a Mistral [INST] prompt. Handles 503 model-loading retry. Falls back to raw data formatting if LLM is unavailable. |
| **queryExpansion.service.js** | Expands user queries with medical synonyms from a hardcoded map of 10 common conditions. Returns primary, OR-expanded, and array-style search terms. |

---

## Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `PORT` | Server port | `5000` |
| `NODE_ENV` | Environment | `development` |
| `MONGODB_URI` | MongoDB connection string | `mongodb://localhost:27017/curalink` |
| `HUGGINGFACE_API_TOKEN` | HuggingFace API bearer token | `hf_xxxx...` |
| `HUGGINGFACE_MODEL` | Model identifier | `mistralai/Mistral-7B-Instruct-v0.2` |
| `PUBMED_BASE_URL` | PubMed E-utilities base | `https://eutils.ncbi.nlm.nih.gov/entrez/eutils` |
| `OPENALEX_BASE_URL` | OpenAlex API base | `https://api.openalex.org` |
| `CLINICALTRIALS_BASE_URL` | ClinicalTrials.gov v2 base | `https://clinicaltrials.gov/api/v2` |
| `FRONTEND_URL` | CORS allowed origin | `http://localhost:5173` |

---

## Known Limitations & Future Improvements

1. **Synonym map is hardcoded** — Should be replaced with MeSH/SNOMED ontology lookup
2. **No authentication** — Add JWT or API key auth before deploying
3. **HuggingFace free tier** — Rate limited, model loading delays. Consider a dedicated inference endpoint
4. **No caching** — Redis caching for repeated queries would reduce API calls
5. **Dedup uses Jaccard similarity** — Could be improved with TF-IDF or embedding-based similarity
6. **No unit tests** — Add Jest/Mocha tests for each service
7. **PubMed rate limit** — NCBI recommends max 3 requests/second; add request queuing for scale
8. **No WebSocket** — Streaming responses would improve UX for long LLM generations

---

## Local Development Commands

```bash
# Start backend (dev mode with hot-reload)
cd backend
npm run dev

# Start backend (production)
npm start

# Test health endpoint
curl http://localhost:5000/health

# Send a test query
curl -X POST http://localhost:5000/api/chat/message \
  -H "Content-Type: application/json" \
  -d '{"message":"What are the latest treatments for parkinson disease?","disease":"parkinson","intent":"treatment options"}'

# Check conversation history
curl http://localhost:5000/api/chat/history/<sessionId>

# Clear conversation
curl -X DELETE http://localhost:5000/api/chat/history/<sessionId>
```

---

## Self-Audit Results

### ✅ All Files Checked

| Check | Result |
|-------|--------|
| All `require()` paths correct | ✅ Verified — server loads without errors |
| No `import/export` syntax (CommonJS only) | ✅ All files use `require()` / `module.exports` |
| All async functions have `try/catch` | ✅ Every service and controller function wrapped |
| All axios calls have `timeout` | ✅ `API_TIMEOUT` (10s) for APIs, `LLM_TIMEOUT` (30s) for HF |
| No hardcoded API keys/URLs | ✅ All from `process.env` or `constants.js` |
| All Mongoose operations `await`ed | ✅ `findOne`, `save`, `deleteOne` all awaited |
| Error responses return JSON | ✅ Never plain text |
| `Promise.allSettled` used | ✅ In chat controller for parallel API calls |
| xml2js array handling | ✅ `explicitArray: false` + explicit Array.isArray checks |
| OpenAlex abstract null handling | ✅ `reconstructAbstract()` with null fallback |
| ClinicalTrials deep optional chaining | ✅ `?.` on every nested field |
| HuggingFace array/object response | ✅ `extractGeneratedText` handles both |
| `module.exports` on every file | ✅ All 11 code files export correctly |
| Server route line uncommented | ✅ `app.use('/api/chat', require('./routes/chat.routes'))` |

*Generated: April 18, 2026*
