import { useState, useEffect, useRef } from 'react'
import ReactMarkdown from 'react-markdown'
import ResearchCard from './ResearchCard'
import TrialCard from './TrialCard'

export default function MessageBubble({ message }) {
    if (message.role === 'error') return <ErrorBubble content={message.content} />
    if (message.role === 'user') return <UserBubble content={message.content} timestamp={message.timestamp} />
    return <AssistantBubble message={message} />
}

/* ─── User ─────────────────────────────── */
function UserBubble({ content, timestamp }) {
    return (
        <div className="flex flex-col items-end w-full opacity-0 animate-slide-right" style={{ animationFillMode: 'forwards' }}>
            <div className="max-w-2xl bg-surface-high/50 px-6 py-4 rounded-2xl rounded-tr-sm border border-outline-var/10 ghost-shadow">
                <p className="font-headline italic text-base text-primary-dim leading-relaxed">"{content}"</p>
            </div>
            <span className="text-[10px] text-tertiary/40 mt-1.5 mr-2 font-body">{fmtTime(timestamp)}</span>
        </div>
    )
}

/* ─── Assistant with Typewriter ────────── */
function AssistantBubble({ message }) {
    const fullText = message.content || ''
    const pubs = message.publications || []
    const trials = message.clinicalTrials || []
    const sources = message.sources || []

    // ★ FIX: Use isNew flag instead of timestamp comparison
    const shouldTypewrite = message.isNew === true && fullText.length > 0 && fullText.length <= 2000

    const [displayedText, setDisplayedText] = useState(shouldTypewrite ? '' : fullText)
    const [done, setDone] = useState(!shouldTypewrite)
    const idxRef = useRef(0)

    useEffect(() => {
        if (!shouldTypewrite) { setDisplayedText(fullText); setDone(true); return }

        idxRef.current = 0
        setDisplayedText('')
        setDone(false)

        const iv = setInterval(() => {
            idxRef.current += 2
            if (idxRef.current >= fullText.length) {
                setDisplayedText(fullText)
                setDone(true)
                clearInterval(iv)
            } else {
                setDisplayedText(fullText.slice(0, idxRef.current))
            }
        }, 10)

        return () => clearInterval(iv)
    }, [fullText, shouldTypewrite])

    const hasTabs = pubs.length > 0 || trials.length > 0 || sources.length > 0
    const tabs = []
    if (pubs.length > 0) tabs.push({ key: 'research', label: `Research (${pubs.length})` })
    if (trials.length > 0) tabs.push({ key: 'trials', label: `Trials (${trials.length})` })
    if (sources.length > 0) tabs.push({ key: 'sources', label: 'Sources' })
    const [activeTab, setActiveTab] = useState(tabs[0]?.key || '')

    return (
        <div className="flex flex-col items-start w-full gap-4 opacity-0 animate-fade-up" style={{ animationFillMode: 'forwards' }}>
            {/* Label */}
            <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center border border-primary/20">
                    <span className="font-headline text-xs text-primary">✦</span>
                </div>
                <span className="text-primary font-body text-[10px] tracking-widest uppercase font-semibold">CuraLink</span>
            </div>

            {/* Text */}
            <div className="max-w-3xl pl-10">
                <div className="font-body text-on-surface text-sm leading-relaxed prose prose-invert max-w-none prose-headings:font-headline prose-headings:text-on-surface prose-a:text-primary prose-strong:text-on-surface prose-p:text-on-surface-var">
                    <ReactMarkdown>{displayedText}</ReactMarkdown>
                    {!done && <span className="cursor-blink" />}
                </div>

                {/* Tabs — show after typewriter finishes */}
                {done && hasTabs && (
                    <div className="mt-6 border-t border-surface-low pt-4 opacity-0 animate-fade-up" style={{ animationDelay: '100ms', animationFillMode: 'forwards' }}>
                        <div className="flex gap-0 border-b border-surface-low mb-5">
                            {tabs.map(t => (
                                <button
                                    key={t.key}
                                    onClick={() => setActiveTab(t.key)}
                                    className={`px-4 py-2 text-xs font-body font-medium transition-colors duration-200 -mb-px ${activeTab === t.key
                                            ? 'text-primary border-b-2 border-primary'
                                            : 'text-tertiary hover:text-on-surface-var border-b-2 border-transparent'
                                        }`}
                                >
                                    {t.label}
                                </button>
                            ))}
                        </div>

                        {activeTab === 'research' && pubs.map((pub, i) => <ResearchCard key={i} pub={pub} index={i} />)}
                        {activeTab === 'trials' && trials.map((trial, i) => <TrialCard key={i} trial={trial} index={i} />)}
                        {activeTab === 'sources' && (
                            <div className="space-y-2">
                                {sources.map((src, i) => (
                                    <p key={i} className="font-mono text-[11px] text-tertiary leading-relaxed border-l-2 border-surface-high pl-3 opacity-0 animate-fade-up" style={{ animationDelay: `${i * 60}ms`, animationFillMode: 'forwards' }}>
                                        [{i + 1}] {src}
                                    </p>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {done && <span className="block mt-3 text-[10px] text-tertiary/40 font-body">{fmtTime(message.timestamp)}</span>}
            </div>
        </div>
    )
}

/* ─── Error ────────────────────────────── */
function ErrorBubble({ content }) {
    return (
        <div className="flex justify-center opacity-0 animate-fade-up" style={{ animationFillMode: 'forwards' }}>
            <div className="flex items-center gap-2 px-5 py-3 rounded-lg max-w-md text-sm bg-error/10 border border-error/25 text-error font-body">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>
                <span>{content}</span>
            </div>
        </div>
    )
}

function fmtTime(d) {
    if (!d) return ''
    try { return new Date(d).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) } catch { return '' }
}
