/**
 * CuraLink — ChatPage
 * Main page: sidebar + header + message feed + input.
 */
import { useEffect, useRef, useCallback } from 'react';
import { Sparkles, FlaskConical, Microscope, HeartPulse } from 'lucide-react';
import Sidebar from '../components/layout/Sidebar';
import ChatHeader from '../components/layout/ChatHeader';
import MessageBubble, { TypingIndicator } from '../components/chat/MessageBubble';
import ChatInput from '../components/chat/ChatInput';
import useChat from '../hooks/useChat';
import { useChatContext } from '../context/ChatContext';

const EXAMPLE_QUERIES = [
    { text: "Latest treatments for Parkinson's", disease: 'parkinson', intent: 'treatment', icon: Sparkles },
    { text: 'Clinical trials for diabetes type 2', disease: 'diabetes', intent: 'clinical trials', icon: FlaskConical },
    { text: "Recent Alzheimer's research", disease: 'alzheimer', intent: 'recent research', icon: Microscope },
    { text: 'Heart disease prevention studies', disease: 'heart disease', intent: 'prevention', icon: HeartPulse },
];

export default function ChatPage() {
    const {
        messages, isLoading, sessionId, context,
        sendMessage, clearHistory, startNewSession, loadHistory,
    } = useChat();

    const { activeSessionId, upsertSession, setActiveSession } = useChatContext();
    const bottomRef = useRef(null);
    const feedRef = useRef(null);

    // Auto-scroll on new messages
    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isLoading]);

    // Reload messages when activeSessionId changes (sidebar click)
    useEffect(() => {
        if (activeSessionId && activeSessionId !== sessionId) {
            loadHistory(activeSessionId);
        }
    }, [activeSessionId]); // eslint-disable-line react-hooks/exhaustive-deps

    // Track last expanded query for header
    const lastAssistant = [...messages].reverse().find((m) => m.role === 'assistant');
    const queryExpanded = lastAssistant?.queryExpanded || '';

    // Handle message send
    const handleSend = useCallback((message, disease, intent, location) => {
        sendMessage(message, disease, intent, location);
        // Update sidebar session
        const title = disease || message.substring(0, 35);
        upsertSession(sessionId, title, message);
        setActiveSession(sessionId);
    }, [sendMessage, sessionId, upsertSession, setActiveSession]);

    // Handle example query click
    const handleExample = useCallback((example) => {
        handleSend(example.text, example.disease, example.intent, '');
    }, [handleSend]);

    // Handle session switch
    const handleSelectSession = useCallback((sid) => {
        if (sid !== sessionId) {
            setActiveSession(sid);
        }
    }, [sessionId, setActiveSession]);

    // Handle new session
    const handleNewSession = useCallback(() => {
        startNewSession();
    }, [startNewSession]);

    const isEmpty = messages.length === 0;

    return (
        <div className="flex h-screen overflow-hidden" style={{ backgroundColor: 'var(--bg-primary)' }}>
            {/* ─── Sidebar ──────────────────────────────────── */}
            <Sidebar
                onSelectSession={handleSelectSession}
                onNewSession={handleNewSession}
                activeSessionId={sessionId}
            />

            {/* ─── Main Area ────────────────────────────────── */}
            <main className="flex-1 flex flex-col min-w-0 h-screen">
                <ChatHeader
                    context={context}
                    queryExpanded={queryExpanded}
                    onClearHistory={clearHistory}
                    isConnected={true}
                />

                {/* ─── Message Feed / Welcome ─────────────────── */}
                <div ref={feedRef} className="flex-1 overflow-y-auto">
                    {isEmpty ? (
                        <WelcomeScreen onExample={handleExample} />
                    ) : (
                        <div className="max-w-[800px] mx-auto px-4 md:px-6 py-6 space-y-6">
                            {messages.map((msg, i) => (
                                <div key={i}>
                                    {i > 0 && messages[i - 1]?.role !== msg.role && (
                                        <hr className="my-4 border-0 h-px" style={{ backgroundColor: 'var(--border-color)' }} />
                                    )}
                                    <MessageBubble message={msg} />
                                </div>
                            ))}

                            {isLoading && (
                                <div>
                                    <hr className="my-4 border-0 h-px" style={{ backgroundColor: 'var(--border-color)' }} />
                                    <TypingIndicator />
                                </div>
                            )}

                            <div ref={bottomRef} />
                        </div>
                    )}
                </div>

                {/* ─── Input ──────────────────────────────────── */}
                <ChatInput onSend={handleSend} isLoading={isLoading} context={context} />
            </main>
        </div>
    );
}

/* ─── Welcome Screen ─────────────────────────────────── */
function WelcomeScreen({ onExample }) {
    return (
        <div className="flex-1 flex items-center justify-center px-4 py-16">
            <div className="text-center max-w-lg animate-fade-in">
                {/* Monogram */}
                <div
                    className="w-20 h-20 rounded-2xl mx-auto mb-6 flex items-center justify-center font-display text-3xl font-bold"
                    style={{ backgroundColor: 'var(--accent-glow)', color: 'var(--accent-primary)', border: '1px solid var(--accent-secondary)' }}
                >
                    C
                </div>

                <h2 className="font-display text-[28px] font-bold mb-3" style={{ color: 'var(--text-primary)' }}>
                    Your Medical Research Companion
                </h2>
                <p className="text-sm mb-8 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                    Search thousands of publications and clinical trials.
                    Get AI-synthesized, evidence-based answers to your medical questions.
                </p>

                {/* Example queries */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {EXAMPLE_QUERIES.map((ex, i) => {
                        const Icon = ex.icon;
                        return (
                            <button
                                key={i}
                                onClick={() => onExample(ex)}
                                className="group flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-all duration-200 hover:-translate-y-0.5"
                                style={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-color)' }}
                                onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'var(--accent-secondary)'; }}
                                onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'var(--border-color)'; }}
                            >
                                <Icon size={18} style={{ color: 'var(--accent-primary)' }} className="shrink-0" />
                                <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                                    {ex.text}
                                </span>
                            </button>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
