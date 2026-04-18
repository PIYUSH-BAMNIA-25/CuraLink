/**
 * CuraLink — ChatPage
 * Main page: sidebar + header + message feed + input + welcome screen.
 */
import { useEffect, useRef, useCallback } from 'react'
import { Trash2 } from 'lucide-react'
import Sidebar from '../components/layout/Sidebar'
import MessageBubble from '../components/chat/MessageBubble'
import TypingIndicator from '../components/chat/TypingIndicator'
import ChatInput from '../components/chat/ChatInput'
import useChat from '../hooks/useChat'
import { useChatContext } from '../context/ChatContext'

const EXAMPLE_QUERIES = [
    { label: "Latest Parkinson's treatments", disease: 'parkinson', intent: 'treatment options' },
    { label: 'Clinical trials for diabetes', disease: 'diabetes', intent: 'clinical trials' },
    { label: "Recent Alzheimer's research", disease: 'alzheimer', intent: 'recent research' },
    { label: 'Heart disease prevention', disease: 'heart disease', intent: 'prevention' },
]

export default function ChatPage() {
    const {
        messages, isLoading, sessionId, context,
        sendMessage, clearHistory, startNewSession, loadHistory,
    } = useChat()

    const { activeSessionId, upsertSession, setActiveSession } = useChatContext()
    const bottomRef = useRef(null)

    // Auto-scroll on new messages
    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, [messages, isLoading])

    // Reload messages when sidebar session changes
    useEffect(() => {
        if (activeSessionId && activeSessionId !== sessionId) {
            loadHistory(activeSessionId)
        }
    }, [activeSessionId]) // eslint-disable-line react-hooks/exhaustive-deps

    // Last expanded query for header
    const lastAssistant = [...messages].reverse().find((m) => m.role === 'assistant')
    const queryExpanded = lastAssistant?.queryExpanded || ''

    const handleSend = useCallback((message, disease, intent, location) => {
        sendMessage(message, disease, intent, location)
        const title = disease || message.substring(0, 35)
        upsertSession(sessionId, title, message)
        setActiveSession(sessionId)
    }, [sendMessage, sessionId, upsertSession, setActiveSession])

    const handleExampleQuery = useCallback((label, disease, intent) => {
        handleSend(label, disease, intent, '')
    }, [handleSend])

    const handleSelectSession = useCallback((sid) => {
        if (sid !== sessionId) setActiveSession(sid)
    }, [sessionId, setActiveSession])

    const handleNewSession = useCallback(() => {
        startNewSession()
    }, [startNewSession])

    const isEmpty = messages.length === 0

    return (
        <div className="flex h-screen overflow-hidden bg-bg-primary">
            {/* Sidebar */}
            <Sidebar
                onSelectSession={handleSelectSession}
                onNewSession={handleNewSession}
                activeSessionId={sessionId}
            />

            {/* Main Area */}
            <main className="flex-1 flex flex-col min-w-0 h-screen">
                {/* Header */}
                <header className="sticky top-0 z-10 flex items-center justify-between px-6 h-[60px] min-h-[60px] border-b border-border-warm bg-bg-primary/85 backdrop-blur-md">
                    <div className="flex items-center gap-2">
                        {context?.disease && (
                            <span className="text-xs font-medium px-3 py-1 rounded-full bg-accent-glow text-accent border border-accent-dim">
                                {context.disease}
                            </span>
                        )}
                        {queryExpanded && (
                            <span className="text-[11px] text-text-faint hidden lg:block max-w-[250px] truncate">
                                Query: {queryExpanded}
                            </span>
                        )}
                    </div>
                    <div className="flex items-center gap-3">
                        <button
                            onClick={clearHistory}
                            className="p-2 rounded-lg text-text-faint hover:text-error-red hover:bg-bg-tertiary transition-colors duration-200"
                            title="Clear conversation"
                        >
                            <Trash2 size={16} />
                        </button>
                        <div className="flex items-center gap-1.5">
                            <div className="w-2 h-2 rounded-full bg-pubmed-fg" />
                            <span className="text-[10px] text-text-faint">Connected</span>
                        </div>
                    </div>
                </header>

                {/* Message Feed / Welcome */}
                <div className="flex-1 overflow-y-auto">
                    {isEmpty ? (
                        <div className="flex flex-col items-center justify-center h-full text-center px-8 animate-fade-up">
                            {/* Monogram */}
                            <div className="w-16 h-16 rounded-2xl bg-bg-secondary border border-border-warm flex items-center justify-center mb-6 shadow-gold">
                                <span className="font-display text-3xl text-accent font-bold">C</span>
                            </div>

                            <h1 className="font-display text-2xl text-text-warm font-semibold mb-2">
                                Your Medical Research Companion
                            </h1>
                            <p className="font-body text-text-muted text-sm mb-10 max-w-sm leading-relaxed">
                                Ask about any disease, treatment, or clinical research. CuraLink searches thousands of
                                peer-reviewed publications and active clinical trials to bring you structured, source-backed answers.
                            </p>

                            {/* Example chips */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-lg">
                                {EXAMPLE_QUERIES.map((q) => (
                                    <button
                                        key={q.label}
                                        onClick={() => handleExampleQuery(q.label, q.disease, q.intent)}
                                        className="text-left p-4 bg-bg-secondary border border-border-warm rounded-xl hover:border-accent-dim hover:bg-bg-tertiary transition-all duration-200 group"
                                    >
                                        <p className="font-body text-text-muted text-[12px] group-hover:text-text-warm transition-colors leading-snug">
                                            {q.label}
                                        </p>
                                    </button>
                                ))}
                            </div>
                        </div>
                    ) : (
                        <div className="max-w-[800px] mx-auto px-4 md:px-6 py-6 space-y-6">
                            {messages.map((msg, i) => (
                                <div key={i}>
                                    {i > 0 && messages[i - 1]?.role !== msg.role && (
                                        <hr className="my-4 border-0 h-px bg-border-warm" />
                                    )}
                                    <MessageBubble message={msg} />
                                </div>
                            ))}

                            {isLoading && (
                                <div>
                                    <hr className="my-4 border-0 h-px bg-border-warm" />
                                    <TypingIndicator />
                                </div>
                            )}

                            <div ref={bottomRef} />
                        </div>
                    )}
                </div>

                {/* Input */}
                <ChatInput onSend={handleSend} isLoading={isLoading} context={context} />
            </main>
        </div>
    )
}
