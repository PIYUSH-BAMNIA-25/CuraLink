/**
 * CuraLink — MessageBubble
 * User quotes (italic Newsreader), Assistant with REAL typewriter, gold links, copy buttons.
 */
import { useState, useEffect, useRef, useCallback } from 'react'
import ReactMarkdown from 'react-markdown'
import ResearchCard from './ResearchCard'
import TrialCard from './TrialCard'

export default function MessageBubble({ message }) {
    if (message.role === 'error') return <ErrorBubble content={message.content} />
    if (message.role === 'user') return <UserBubble content={message.content} timestamp={message.timestamp} />
    return <AssistantBubble message={message} />
}

/* ─── Copy Button Component ──────────── */
function CopyBtn({ text, className = '' }) {
    const [copied, setCopied] = useState(false)
    const copy = async () => {
        try { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 2000) }
        catch { /* noop */ }
    }
    return (
        <button onClick={copy} title="Copy to clipboard" className={`inline-flex items-center gap-1 text-[10px] font-body transition-all duration-200 ${copied ? 'text-emerald-500' : 'text-tertiary hover:text-primary'} ${className}`}>
            {copied ? (
                <><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12" /></svg>Copied</>
            ) : (
                <><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="9" y="9" width="13" height="13" rx="2" /><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" /></svg>Copy</>
            )}
        </button>
    )
}

/* ─── User ─────────────────────────────── */
function UserBubble({ content, timestamp }) {
    return (
        <div className="flex flex-col items-end w-full opacity-0 animate-slide-right" style={{ animationFillMode: 'forwards' }}>
            <div className="max-w-2xl bg-surface-high/50 px-6 py-4 rounded-2xl rounded-tr-sm border border-outline-var/10 ghost-shadow relative group">
                <p className="font-headline italic text-base text-primary-dim leading-relaxed pr-8">"{content}"</p>
                <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
                    <CopyBtn text={content} />
                </div>
            </div>
            <span className="text-[10px] text-tertiary/40 mt-1.5 mr-2 font-body">{fmtTime(timestamp)}</span>
        </div>
    )
}

/* ─── Assistant with REAL Typewriter ───── */
function AssistantBubble({ message }) {
    const fullText = message.content || ''
    const pubs = message.publications || []
    const trials = message.clinicalTrials || []
    const sources = message.sources || []

    // ★ ROBUST typewriter: use ref to track if we've already completed
    const hasTyped = useRef(false)
    const shouldAnimate = message.isNew === true && !hasTyped.current

    const [displayedText, setDisplayedText] = useState('')
    const [done, setDone] = useState(false)

    useEffect(() => {
        // Already typed once for this component instance
        if (hasTyped.current) {
            setDisplayedText(fullText)
            setDone(true)
            return
        }

        // Not a new message → show instantly
        if (!message.isNew) {
            setDisplayedText(fullText)
            setDone(true)
            hasTyped.current = true
            return
        }

        // No text → done
        if (!fullText) {
            setDone(true)
            hasTyped.current = true
            return
        }

        // ★ TYPEWRITER: char by char
        let idx = 0
        setDisplayedText('')
        setDone(false)

        const timer = setInterval(() => {
            idx += 3 // 3 chars per tick
            if (idx >= fullText.length) {
                setDisplayedText(fullText)
                setDone(true)
                hasTyped.current = true
                clearInterval(timer)
            } else {
                setDisplayedText(fullText.slice(0, idx))
            }
        }, 12) // 12ms per tick = smooth typewriter

        return () => clearInterval(timer)
    }, [fullText, message.isNew])

    const hasTabs = pubs.length > 0 || trials.length > 0 || sources.length > 0
    const tabs = []
    if (pubs.length > 0) tabs.push({ key: 'research', label: `Research (${pubs.length})` })
    if (trials.length > 0) tabs.push({ key: 'trials', label: `Trials (${trials.length})` })
    if (sources.length > 0) tabs.push({ key: 'sources', label: 'Sources' })
    const [activeTab, setActiveTab] = useState(tabs[0]?.key || 'research')

    return (
        <div className="flex flex-col items-start w-full gap-4 opacity-0 animate-fade-up" style={{ animationFillMode: 'forwards' }}>
            {/* Label */}
            <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center border border-primary/20">
                    <span className="font-headline text-xs text-primary">✦</span>
                </div>
                <span className="text-primary font-body text-[10px] tracking-widest uppercase font-semibold">CuraLink</span>
            </div>

            {/* Text body */}
            <div className="max-w-3xl pl-10 relative group/answer">
                <div className="font-body text-on-surface text-sm leading-relaxed whitespace-pre-wrap">
                    <ReactMarkdown
                        components={{
                            strong: ({ children }) => <strong className="text-on-surface font-semibold">{children}</strong>,
                            a: ({ href, children }) => (
                                <a href={href} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline font-medium">{children}</a>
                            ),
                            p: ({ children }) => <p className="mb-2 text-on-surface-var">{children}</p>,
                            li: ({ children }) => <li className="text-on-surface-var ml-4 list-disc">{children}</li>,
                        }}
                    >
                        {displayedText}
                    </ReactMarkdown>
                    {!done && <span className="cursor-blink" />}
                </div>

                {/* Copy button for answer — appears on hover */}
                {done && fullText && (
                    <div className="absolute top-0 right-0 opacity-0 group-hover/answer:opacity-100 transition-opacity">
                        <CopyBtn text={fullText} />
                    </div>
                )}

                {/* ─── Tabs (appear after typewriter finishes) ──── */}
                {done && hasTabs && (
                    <div className="mt-6 border-t border-surface-low pt-4 opacity-0 animate-fade-up" style={{ animationDelay: '150ms', animationFillMode: 'forwards' }}>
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
