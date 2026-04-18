import { useState, useEffect, useRef as useRefHook } from 'react';
import ReactMarkdown from 'react-markdown';
import { AlertCircle } from 'lucide-react';
import ResearchCard from './ResearchCard';
import TrialCard from './TrialCard';

export default function MessageBubble({ message }) {
    if (message.role === 'error') return <ErrorBubble content={message.content} />;
    if (message.role === 'user') return <UserBubble content={message.content} timestamp={message.timestamp} />;
    return <AssistantBubble message={message} />;
}

/* ─── User Message ──────────────────────────────────── */
function UserBubble({ content, timestamp }) {
    return (
        <div className="flex justify-end animate-slide-up">
            <div className="max-w-[75%] md:max-w-[60%]">
                <div
                    className="px-5 py-3.5 rounded-2xl rounded-br-sm"
                    style={{ backgroundColor: 'rgba(200,169,110,0.12)', border: '1px solid rgba(200,169,110,0.25)' }}
                >
                    <p className="font-display italic text-sm leading-relaxed" style={{ color: 'var(--text-primary)' }}>
                        {content}
                    </p>
                </div>
                <div className="flex justify-end items-center gap-2 mt-1.5 pr-1">
                    <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
                        {formatTime(timestamp)}
                    </span>
                    <div
                        className="w-6 h-6 rounded-full flex items-center justify-center text-[9px] font-bold"
                        style={{ backgroundColor: 'var(--accent-glow)', color: 'var(--accent-primary)', border: '1px solid var(--accent-secondary)' }}
                    >
                        PB
                    </div>
                </div>
            </div>
        </div>
    );
}

/* ─── Assistant Message with Typewriter ──────────────── */
function AssistantBubble({ message }) {
    const fullText = message.content || '';
    const [displayedText, setDisplayedText] = useState('');
    const [isTypingDone, setIsTypingDone] = useState(false);
    const indexRef = useRefHook(0);

    useEffect(() => {
        // If message was loaded from history, show immediately
        if (!fullText) { setIsTypingDone(true); return; }

        // Check if this is an old message (loaded from history)
        const messageAge = Date.now() - new Date(message.timestamp).getTime();
        if (messageAge > 5000) {
            setDisplayedText(fullText);
            setIsTypingDone(true);
            return;
        }

        // Typewriter effect for new messages
        indexRef.current = 0;
        setDisplayedText('');
        setIsTypingDone(false);

        const interval = setInterval(() => {
            indexRef.current += 1;
            if (indexRef.current >= fullText.length) {
                setDisplayedText(fullText);
                setIsTypingDone(true);
                clearInterval(interval);
            } else {
                setDisplayedText(fullText.slice(0, indexRef.current));
            }
        }, 8);

        return () => clearInterval(interval);
    }, [fullText]); // eslint-disable-line react-hooks/exhaustive-deps

    const hasPubs = message.publications?.length > 0;
    const hasTrials = message.clinicalTrials?.length > 0;
    const hasSources = message.sources?.length > 0;
    const hasTabs = hasPubs || hasTrials || hasSources;

    const tabs = [];
    if (hasPubs) tabs.push('Research');
    if (hasTrials) tabs.push('Clinical Trials');
    if (hasSources) tabs.push('Sources');

    const [activeTab, setActiveTab] = useState(tabs[0] || null);

    return (
        <div className="animate-slide-up">
            {/* Label */}
            <span className="text-[10px] font-medium uppercase tracking-wider mb-1.5 block"
                style={{ color: 'var(--accent-primary)' }}>
                CuraLink
            </span>

            {/* Main text with typewriter */}
            <div className="prose-curalink">
                <ReactMarkdown>{displayedText}</ReactMarkdown>
                {!isTypingDone && (
                    <span
                        className="inline-block w-0.5 h-4 ml-0.5 animate-pulse"
                        style={{ backgroundColor: 'var(--accent-primary)', verticalAlign: 'text-bottom' }}
                    />
                )}
            </div>

            {/* ─── Tabs (show after typing done) ─────────── */}
            {isTypingDone && hasTabs && (
                <div className="mt-4 animate-fade-in">
                    <div className="flex gap-1 border-b" style={{ borderColor: 'var(--border-color)' }}>
                        {tabs.map((tab) => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className="px-4 py-2 text-xs font-medium transition-colors duration-200 relative"
                                style={{ color: activeTab === tab ? 'var(--accent-primary)' : 'var(--text-muted)' }}
                            >
                                {tab}
                                {activeTab === tab && (
                                    <div className="absolute bottom-0 left-0 right-0 h-[2px]" style={{ backgroundColor: 'var(--accent-primary)' }} />
                                )}
                            </button>
                        ))}
                    </div>

                    {/* Tab Content */}
                    <div className="mt-3 animate-fade-in">
                        {activeTab === 'Research' && hasPubs && (
                            <div className="grid gap-3">
                                {message.publications.map((pub, i) => (
                                    <ResearchCard key={i} publication={pub} />
                                ))}
                            </div>
                        )}

                        {activeTab === 'Clinical Trials' && hasTrials && (
                            <div className="grid gap-3">
                                {message.clinicalTrials.map((trial, i) => (
                                    <TrialCard key={i} trial={trial} />
                                ))}
                            </div>
                        )}

                        {activeTab === 'Sources' && hasSources && (
                            <div className="space-y-2">
                                {message.sources.map((source, i) => (
                                    <p key={i} className="text-xs font-mono leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                                        [{i + 1}] {source}
                                    </p>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Timestamp */}
            {isTypingDone && (
                <div className="mt-2">
                    <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
                        {formatTime(message.timestamp)}
                    </span>
                </div>
            )}
        </div>
    );
}

/* ─── Error Message ──────────────────────────────────── */
function ErrorBubble({ content }) {
    return (
        <div className="flex justify-center animate-fade-in">
            <div
                className="flex items-center gap-2 px-4 py-2.5 rounded-lg max-w-md text-sm"
                style={{ backgroundColor: 'rgba(232,86,106,0.1)', border: '1px solid rgba(232,86,106,0.25)', color: 'var(--error)' }}
            >
                <AlertCircle size={16} />
                <span>{content}</span>
            </div>
        </div>
    );
}

/* ─── Typing Indicator ───────────────────────────────── */
export function TypingIndicator() {
    return (
        <div className="animate-fade-in">
            <span className="text-[10px] font-medium uppercase tracking-wider mb-1.5 block"
                style={{ color: 'var(--accent-primary)' }}>
                CuraLink
            </span>
            <div className="flex items-center gap-1.5 py-2">
                <div className="w-2 h-2 rounded-full animate-typing-1" style={{ backgroundColor: 'var(--accent-primary)' }} />
                <div className="w-2 h-2 rounded-full animate-typing-2" style={{ backgroundColor: 'var(--accent-primary)' }} />
                <div className="w-2 h-2 rounded-full animate-typing-3" style={{ backgroundColor: 'var(--accent-primary)' }} />
            </div>
        </div>
    );
}

function formatTime(dateStr) {
    if (!dateStr) return '';
    try {
        return new Date(dateStr).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch { return ''; }
}
