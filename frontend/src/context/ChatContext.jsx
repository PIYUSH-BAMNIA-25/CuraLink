/**
 * CuraLink — ChatContext
 * Provides session list management and active session tracking.
 * Persisted to localStorage.
 */
import { createContext, useContext, useState, useCallback, useEffect } from 'react';

const ChatContext = createContext(null);
const SESSIONS_KEY = 'curalink_sessions';
const ACTIVE_KEY = 'curalink_activeSession';

function loadFromStorage(key, fallback) {
    try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
    } catch {
        return fallback;
    }
}

function saveToStorage(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); }
    catch { /* noop */ }
}

export function ChatProvider({ children }) {
    const [sessions, setSessions] = useState(() => loadFromStorage(SESSIONS_KEY, []));
    const [activeSessionId, setActiveSessionId] = useState(() => {
        const stored = loadFromStorage(ACTIVE_KEY, null);
        return stored;
    });

    // Persist sessions
    useEffect(() => { saveToStorage(SESSIONS_KEY, sessions); }, [sessions]);
    useEffect(() => { saveToStorage(ACTIVE_KEY, activeSessionId); }, [activeSessionId]);

    const setActiveSession = useCallback((sessionId) => {
        setActiveSessionId(sessionId);
    }, []);

    const createNewSession = useCallback(() => {
        const newId = crypto.randomUUID();
        const session = {
            sessionId: newId,
            title: 'New Research',
            lastMessage: '',
            timestamp: new Date().toISOString(),
        };
        setSessions((prev) => [session, ...prev]);
        setActiveSessionId(newId);
        return newId;
    }, []);

    const deleteSession = useCallback((sessionId) => {
        setSessions((prev) => prev.filter((s) => s.sessionId !== sessionId));
        if (activeSessionId === sessionId) {
            setActiveSessionId(null);
        }
    }, [activeSessionId]);

    const updateSession = useCallback((sessionId, updates) => {
        setSessions((prev) =>
            prev.map((s) =>
                s.sessionId === sessionId ? { ...s, ...updates, timestamp: new Date().toISOString() } : s
            )
        );
    }, []);

    const upsertSession = useCallback((sessionId, title, lastMessage) => {
        setSessions((prev) => {
            const exists = prev.find((s) => s.sessionId === sessionId);
            if (exists) {
                return prev.map((s) =>
                    s.sessionId === sessionId
                        ? { ...s, title: title || s.title, lastMessage, timestamp: new Date().toISOString() }
                        : s
                );
            }
            return [
                { sessionId, title: title || 'New Research', lastMessage, timestamp: new Date().toISOString() },
                ...prev,
            ];
        });
    }, []);

    return (
        <ChatContext.Provider value={{
            sessions,
            activeSessionId,
            setActiveSession,
            createNewSession,
            deleteSession,
            updateSession,
            upsertSession,
        }}>
            {children}
        </ChatContext.Provider>
    );
}

export function useChatContext() {
    const ctx = useContext(ChatContext);
    if (!ctx) throw new Error('useChatContext must be used within ChatProvider');
    return ctx;
}
