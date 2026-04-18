/**
 * CuraLink — useChat Hook
 * All chat state and logic: messages, loading, session, context.
 */
import { useState, useEffect, useCallback, useRef } from 'react';
import * as api from '../services/api.service';

const STORAGE_KEY = 'curalink_sessionId';

function getStoredSessionId() {
    try { return localStorage.getItem(STORAGE_KEY) || ''; }
    catch { return ''; }
}

function storeSessionId(id) {
    try { localStorage.setItem(STORAGE_KEY, id); }
    catch { /* noop */ }
}

export default function useChat() {
    const [messages, setMessages] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [sessionId, setSessionId] = useState(() => {
        const stored = getStoredSessionId();
        if (stored) return stored;
        const newId = crypto.randomUUID();
        storeSessionId(newId);
        return newId;
    });
    const [context, setContext] = useState({ disease: '', intent: '', location: '' });
    const initialLoadDone = useRef(false);

    // Load history on mount
    useEffect(() => {
        if (initialLoadDone.current) return;
        initialLoadDone.current = true;
        if (sessionId) {
            loadHistory(sessionId);
        }
    }, []); // eslint-disable-line react-hooks/exhaustive-deps

    const loadHistory = useCallback(async (sid) => {
        const id = sid || sessionId;
        if (!id) return;
        const { data } = await api.getHistory(id);
        if (data?.success && data.messages?.length > 0) {
            setMessages(data.messages.map((m) => ({
                role: m.role,
                content: m.content,
                timestamp: m.timestamp || new Date().toISOString(),
            })));
            if (data.context) setContext(data.context);
        }
    }, [sessionId]);

    const sendMessage = useCallback(async (message, disease, intent, location) => {
        if (!message.trim()) return;

        const resolvedDisease = disease || context.disease;
        const resolvedIntent = intent || context.intent;
        const resolvedLocation = location || context.location;

        // Optimistic user message
        const userMsg = {
            role: 'user',
            content: message,
            timestamp: new Date().toISOString(),
        };
        setMessages((prev) => [...prev, userMsg]);
        setIsLoading(true);

        const { data, error } = await api.sendMessage({
            message,
            sessionId,
            disease: resolvedDisease,
            intent: resolvedIntent,
            location: resolvedLocation,
        });

        if (error || !data?.success) {
            setMessages((prev) => [
                ...prev,
                { role: 'error', content: error || 'Something went wrong. Please try again.', timestamp: new Date().toISOString() },
            ]);
            setIsLoading(false);
            return;
        }

        // Update sessionId if server gave us one
        if (data.sessionId && data.sessionId !== sessionId) {
            setSessionId(data.sessionId);
            storeSessionId(data.sessionId);
        }

        const assistantMsg = {
            role: 'assistant',
            content: data.response?.text || '',
            publications: data.response?.publications || [],
            clinicalTrials: data.response?.clinicalTrials || [],
            sources: data.response?.sources || [],
            queryExpanded: data.response?.queryExpanded || '',
            timestamp: new Date().toISOString(),
        };
        setMessages((prev) => [...prev, assistantMsg]);

        // Update context
        if (resolvedDisease || resolvedIntent) {
            setContext({
                disease: resolvedDisease || context.disease,
                intent: resolvedIntent || context.intent,
                location: resolvedLocation || context.location,
            });
        }

        setIsLoading(false);
    }, [sessionId, context]);

    const handleClearHistory = useCallback(async () => {
        await api.clearHistory(sessionId);
        setMessages([]);
        setContext({ disease: '', intent: '', location: '' });
        const newId = crypto.randomUUID();
        setSessionId(newId);
        storeSessionId(newId);
    }, [sessionId]);

    const startNewSession = useCallback(() => {
        setMessages([]);
        setContext({ disease: '', intent: '', location: '' });
        const newId = crypto.randomUUID();
        setSessionId(newId);
        storeSessionId(newId);
    }, []);

    return {
        messages,
        isLoading,
        sessionId,
        context,
        sendMessage,
        clearHistory: handleClearHistory,
        loadHistory,
        startNewSession,
    };
}
