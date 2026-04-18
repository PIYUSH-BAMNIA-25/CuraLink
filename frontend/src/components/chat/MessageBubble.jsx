/**
 * CuraLink — MessageBubble
 * Renders user, assistant, and error messages with typewriter + tabbed research.
 */
import { useState, useEffect, useRef } from 'react'
import ReactMarkdown from 'react-markdown'
import { AlertCircle } from 'lucide-react'
import ResearchCard from './ResearchCard'
import TrialCard from './TrialCard'

export default function MessageBubble({ message }) {
    if (message.role === 'error') return <ErrorBubble content={message.content} />
    if (message.role === 'user') return <UserBubble content={message.content} timestamp={message.timestamp} />
    return <AssistantBubble message={message} />
}

/* ─── User Message ──────────────────────────────────── */
function UserBubble({ content, timestamp }) {
    return (
        <div className="flex justify-end animate-fade-up">
            <div className="max-w-[75%] md:max-w-[60%]">
                <div className="px-5 py-3.5 rounded-2xl rounded-br-sm bg-accent-glow border border-accent-dim/25">
                    <p className="font-display italic text-sm leading-relaxed text-text-warm">
                        {content}
                    </p>
                </div>
                <div className="flex justify-end items-center gap-2 mt-1.5 pr-1">
                    <span className="text-[10px] text-text-faint">{formatTime(timestamp)}</span>
                    <div className="w-6 h-6 rounded-full flex items-center justify-center text-[9px] font-bold bg-accent-glow text-accent border border-accent-dim">
                        PB
                    </div>
                </div>
            </div>
        </div>
    )
}

/* ─── Assistant Message with Typewriter ──────────────── */
function AssistantBubble({ message }) {
    const fullText = message.content || ''
    const pubs = message.publications || []
    const trials = message.clinicalTrials || []
    const sources = message.sources || []

    const [displayedText, setDisplayedText] = useState('')
    const [isTypingDone, setIsTypingDone] = useState(false)
    const idxRef = useRef(0)

    useEffect(() => {
        if (!fullText) { setIsTypingDone(true); return }

        // Old messages (from history) — show immediately
        const age = Date.now() - new Date(message.timestamp).getTime()
        if (age > 5000) {
            setDisplayedText(fullText)
            setIsTypingDone(true)
            return
        }

        // Long text — show immediately (typewriter on 2000+ chars is too slow)
        if (fullText.length > 800) {
            setDisplayedText(fullText)
            setIsTypingDone(true)
            return
        }

        // Typewriter for new, short messages
        idxRef.current = 0
        setDisplayedText('')
        setIsTypingDone(false)

        const iv = setInterval(() => {
            idxRef.current += 1
            if (idxRef.current >= fullText.length) {
                setDisplayedText(fullText)
                setIsTypingDone(true)
                clearInterval(iv)
            } else {
                setDisplayedText(fullText.slice(0, idxRef.current))
            }
        }, 6)

        return () => clearInterval(iv)
    }, [fullText]) // eslint-disable-line react-hooks/exhaustive-deps

    const hasPubs = pubs.length > 0
    const hasTrials = trials.length > 0
    const hasSources = sources.length > 0
    const hasTabs = hasPubs || hasTrials || hasSources

    const defaultTab = hasPubs ? 'research' : hasTrials ? 'trials' : 'sources'
    const [activeTab, setActiveTab] = useState(defaultTab)

    return (
        <div className="animate-fade-up">
            {/* Label */}
            <span className="text-[10px] font-body font-medium uppercase tracking-widest text-accent mb-1.5 block">
                CuraLink
            </span>

            {/* Main text with typewriter */}
            <div className="prose prose-curalink max-w-none text-sm font-body">
                <ReactMarkdown>{displayedText}</ReactMarkdown>
                {!isTypingDone && <span className="cursor-blink" />}
            </div>

            {/* ─── Tabs (show after typing done) ────────────── */}
            {isTypingDone && hasTabs && (
                <div className="mt-4 border-t border-border-warm pt-4 animate-fade-up">
                    {/* Tab bar */}
                    <div className="flex gap-0 border-b border-border-warm mb-4">
                        {hasPubs && (
                            <button
                                onClick={() => setActiveTab('research')}
                                className={`px-4 py-2 text-xs font-body font-medium transition-colors relative ${activeTab === 'research'
                                        ? 'text-accent border-b-2 border-accent -mb-px'
                                        : 'text-text-faint hover:text-text-muted'
                                    }`}
                            >
                                Research ({pubs.length})
                            </button>
                        )}
                        {hasTrials && (
                            <button
                                onClick={() => setActiveTab('trials')}
                                className={`px-4 py-2 text-xs font-body font-medium transition-colors relative ${activeTab === 'trials'
                                        ? 'text-accent border-b-2 border-accent -mb-px'
                                        : 'text-text-faint hover:text-text-muted'
                                    }`}
                            >
                                Trials ({trials.length})
                            </button>
                        )}
                        {hasSources && (
                            <button
                                onClick={() => setActiveTab('sources')}
                                className={`px-4 py-2 text-xs font-body font-medium transition-colors relative ${activeTab === 'sources'
                                        ? 'text-accent border-b-2 border-accent -mb-px'
                                        : 'text-text-faint hover:text-text-muted'
                                    }`}
                            >
                                Sources
                            </button>
                        )}
                    </div>

                    {/* Tab content */}
                    {activeTab === 'research' && pubs.map((pub, i) => (
                        <ResearchCard key={i} pub={pub} />
                    ))}
                    {activeTab === 'trials' && trials.map((trial, i) => (
                        <TrialCard key={i} trial={trial} />
                    ))}
                    {activeTab === 'sources' && (
                        <div className="space-y-2">
                            {sources.map((src, i) => (
                                <p key={i} className="font-mono text-[11px] text-text-faint leading-relaxed border-l-2 border-border-warm pl-3">
                                    [{i + 1}] {src}
                                </p>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* Timestamp */}
            {isTypingDone && (
                <div className="mt-2">
                    <span className="text-[10px] text-text-faint">{formatTime(message.timestamp)}</span>
                </div>
            )}
        </div>
    )
}

/* ─── Error Message ──────────────────────────────────── */
function ErrorBubble({ content }) {
    return (
        <div className="flex justify-center animate-fade-up">
            <div className="flex items-center gap-2 px-4 py-2.5 rounded-lg max-w-md text-sm bg-error-red/10 border border-error-red/25 text-error-red">
                <AlertCircle size={16} />
                <span>{content}</span>
            </div>
        </div>
    )
}

function formatTime(dateStr) {
    if (!dateStr) return ''
    try {
        return new Date(dateStr).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    } catch { return '' }
}
