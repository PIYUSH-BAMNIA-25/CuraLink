import { useEffect, useRef, useCallback } from 'react'
import Sidebar from '../components/layout/Sidebar'
import MessageBubble from '../components/chat/MessageBubble'
import TypingIndicator from '../components/chat/TypingIndicator'
import ChatInput from '../components/chat/ChatInput'
import useChat from '../hooks/useChat'
import { useChatContext } from '../context/ChatContext'

export default function ChatPage({ initialQuery, onBack, isActive }) {
    const {
        messages, isLoading, sessionId, context,
        sendMessage, clearHistory, startNewSession, loadHistory,
    } = useChat()

    const { activeSessionId, upsertSession, setActiveSession, deleteSession } = useChatContext()
    const bottomRef = useRef(null)
    const lastQueryTs = useRef(null)

    // ★ Handle initial query from landing page
    useEffect(() => {
        if (!isActive || !initialQuery?.query || initialQuery._ts === lastQueryTs.current) return
        lastQueryTs.current = initialQuery._ts

        // Fresh session → send
        const newSid = startNewSession()
        setTimeout(() => {
            sendMessage(initialQuery.query, initialQuery.disease || '', initialQuery.intent || '', '')
            upsertSession(newSid, initialQuery.disease || initialQuery.query.substring(0, 35), initialQuery.query)
            setActiveSession(newSid)
        }, 50)
    }, [initialQuery?._ts, isActive]) // eslint-disable-line react-hooks/exhaustive-deps

    // Auto-scroll
    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, [messages, isLoading])

    // ★ Session switch from sidebar — load that session's history
    useEffect(() => {
        if (!activeSessionId) return
        if (activeSessionId === sessionId) return // already on this session
        loadHistory(activeSessionId)
    }, [activeSessionId]) // eslint-disable-line react-hooks/exhaustive-deps

    const handleSend = useCallback((message, disease, intent) => {
        sendMessage(message, disease, intent, '')
        upsertSession(sessionId, disease || message.substring(0, 35), message)
        setActiveSession(sessionId)
    }, [sendMessage, sessionId, upsertSession, setActiveSession])

    // ★ Session click from sidebar
    const handleSelectSession = useCallback((sid) => {
        setActiveSession(sid)
    }, [setActiveSession])

    // ★ Delete — also clear messages if deleting the active session
    const handleDeleteSession = useCallback((sid) => {
        deleteSession(sid)
        if (sid === sessionId) {
            startNewSession()
        }
    }, [deleteSession, sessionId, startNewSession])

    const handleNewSession = useCallback(() => {
        startNewSession()
        onBack()
    }, [startNewSession, onBack])

    // ★ Clear — clears API-side too, resets to fresh session
    const handleClear = useCallback(() => {
        clearHistory()
    }, [clearHistory])

    return (
        <div className="flex h-screen overflow-hidden bg-surface-lowest">
            <Sidebar
                onSelectSession={handleSelectSession}
                onNewSession={handleNewSession}
                onDeleteSession={handleDeleteSession}
                activeSessionId={sessionId}
            />

            <main className="flex-1 flex flex-col h-full min-w-0 overflow-hidden">
                {/* Header */}
                <header className="flex-shrink-0 z-30 bg-surface-lowest/80 backdrop-blur-xl border-b border-surface-low px-6 py-3 flex items-center justify-between min-h-[56px]">
                    <div className="flex items-center gap-2">
                        <div className="flex items-center gap-1.5 bg-surface-high py-1 px-3 rounded-full">
                            <span className={`w-1.5 h-1.5 rounded-full ${isLoading ? 'bg-primary animate-pulse' : 'bg-emerald-500'}`} />
                            <span className={`font-body text-[10px] tracking-wider uppercase ${isLoading ? 'text-primary' : 'text-emerald-500'}`}>
                                {isLoading ? 'Analyzing' : 'Connected'}
                            </span>
                        </div>
                        {context?.disease && (
                            <div className="bg-surface-cont py-1 px-3 rounded-full border border-outline-var/20">
                                <span className="text-on-surface-var font-body text-xs">{context.disease}</span>
                            </div>
                        )}
                    </div>
                    <button onClick={handleClear} className="text-tertiary hover:text-primary transition-colors flex items-center gap-1.5 text-xs font-body">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 6h18M8 6V4h8v2m-9 0v14h10V6" /></svg>
                        Clear
                    </button>
                </header>

                {/* Feed */}
                <div className="flex-1 overflow-y-auto px-6 pt-6 pb-6 flex flex-col gap-8 w-full max-w-4xl mx-auto">
                    {messages.length === 0 && !isLoading && (
                        <div className="flex flex-col items-center justify-center h-full text-center">
                            <div className="w-12 h-12 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center mb-4">
                                <span className="font-headline text-xl text-primary">C</span>
                            </div>
                            <p className="text-on-surface-var/60 text-sm font-body">Start by typing a query below</p>
                        </div>
                    )}
                    {messages.map((msg, i) => <MessageBubble key={`${sessionId}-${i}`} message={msg} />)}
                    {isLoading && <TypingIndicator />}
                    <div ref={bottomRef} />
                </div>

                <ChatInput onSend={handleSend} isLoading={isLoading} context={context} />
            </main>
        </div>
    )
}
