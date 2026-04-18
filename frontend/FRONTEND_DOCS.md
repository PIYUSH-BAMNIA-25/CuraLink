# CuraLink Frontend — Documentation

## Component Tree

```
App
├── ChatProvider (context)
├── BrowserRouter
│   └── ChatPage
│       ├── Sidebar
│       ├── ChatHeader
│       ├── Message Feed (scroll area)
│       │   ├── WelcomeScreen (empty state)
│       │   ├── MessageBubble (per message)
│       │   │   ├── UserBubble
│       │   │   ├── AssistantBubble
│       │   │   │   ├── ReactMarkdown (prose-curalink)
│       │   │   │   ├── Tabs: Research | Trials | Sources
│       │   │   │   ├── ResearchCard[]
│       │   │   │   └── TrialCard[]
│       │   │   └── ErrorBubble
│       │   └── TypingIndicator
│       └── ChatInput (fixed bottom)
└── Toaster
```

## Design System

| Token | Value | Usage |
|-------|-------|-------|
| `--bg-primary` | `#0F1117` | Main background |
| `--bg-secondary` | `#161B27` | Cards, sidebar, input bar |
| `--bg-tertiary` | `#1E2535` | Inputs, hover states |
| `--accent-primary` | `#C8A96E` | Gold — buttons, links, accents |
| `--accent-secondary` | `#8B7355` | Bronze — secondary elements |
| `--text-primary` | `#E8E0D0` | Main text (warm off-white) |
| `--text-secondary` | `#9A8F7E` | Body text, abstracts |
| `--text-muted` | `#5A5248` | Timestamps, labels |
| Font: Display | Playfair Display | Titles, headers |
| Font: Body | DM Sans | UI text, paragraphs |
| Font: Mono | JetBrains Mono | Source citations |

## State Management

| State | Owner | Flows To |
|-------|-------|----------|
| `messages[]` | `useChat` hook | ChatPage → MessageBubble |
| `isLoading` | `useChat` hook | ChatPage → ChatInput, TypingIndicator |
| `sessionId` | `useChat` hook | ChatPage → Sidebar, API calls |
| `context` | `useChat` hook | ChatPage → ChatHeader, ChatInput |
| `sessions[]` | `ChatContext` | ChatPage → Sidebar |
| `activeSessionId` | `ChatContext` | ChatPage → Sidebar |

## API Integration

| Trigger | Function | Component |
|---------|----------|-----------|
| Send message / click example | `api.sendMessage()` | ChatPage → useChat |
| Page load (if sessionId stored) | `api.getHistory()` | useChat (mount) |
| Clear history button | `api.clearHistory()` | ChatHeader → ChatPage → useChat |

## localStorage Keys

| Key | Format | Read | Written |
|-----|--------|------|---------|
| `curalink_sessionId` | `string` (UUID) | useChat init | useChat on new session |
| `curalink_sessions` | `JSON array` | ChatContext init | ChatContext on change |
| `curalink_activeSession` | `JSON string` | ChatContext init | ChatContext on change |

## Run Locally

```bash
cd frontend
npm run dev          # → http://localhost:5173
npm run build        # production bundle (verified: 0 errors)
npm run preview      # preview production build
```

## Known Limitations

1. **Session switching** — changing sessions in sidebar doesn't reload chat history (simplified for hackathon)
2. **No mobile sidebar toggle** — sidebar hidden on `< md` breakpoints
3. **No image/file support** — text-only queries
4. **No skeleton loading** — uses typing dots instead of content shimmer
5. **Toaster not yet connected** — available but not called from components

## Build Verification

- `npm run build` → **0 errors**, 1,949 modules, 3.66s
- Bundle: 427 KB JS (136 KB gzipped), 15 KB CSS (4.4 KB gzipped)
