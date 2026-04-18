/**
 * CuraLink — Sidebar
 * Left panel: logo, new session, session history.
 */
import { Plus, Trash2, ScrollText } from 'lucide-react'
import { useChatContext } from '../../context/ChatContext'

function timeAgo(dateStr) {
    if (!dateStr) return ''
    const s = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000)
    if (s < 60) return 'Just now'
    if (s < 3600) return `${Math.floor(s / 60)}m ago`
    if (s < 86400) return `${Math.floor(s / 3600)}h ago`
    return `${Math.floor(s / 86400)}d ago`
}

export default function Sidebar({ onNewSession, activeSessionId, onSelectSession }) {
    const { sessions, deleteSession } = useChatContext()

    return (
        <aside className="hidden md:flex flex-col w-[280px] min-w-[280px] h-screen bg-bg-secondary border-r border-border-warm">
            {/* Logo */}
            <div className="px-5 pt-6 pb-4">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-accent-glow border border-accent-dim flex items-center justify-center font-display text-xl font-bold text-accent">
                        C
                    </div>
                    <div>
                        <h1 className="font-display text-lg font-bold text-text-warm">CuraLink</h1>
                        <p className="text-[10px] text-text-faint">Medical Research AI</p>
                    </div>
                </div>
            </div>

            {/* New Session */}
            <div className="px-4 pb-4">
                <button
                    onClick={onNewSession}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium text-accent border border-accent hover:bg-accent hover:text-bg-primary transition-all duration-200 shadow-gold"
                >
                    <Plus size={16} /> New Research
                </button>
            </div>

            {/* Section Label */}
            <div className="px-5 pb-2">
                <span className="text-[10px] font-semibold uppercase tracking-widest text-text-faint">
                    Recent Sessions
                </span>
            </div>

            {/* Session List */}
            <div className="flex-1 overflow-y-auto px-2 space-y-0.5">
                {sessions.length === 0 && (
                    <div className="flex flex-col items-center justify-center py-12 px-4">
                        <ScrollText size={28} className="text-text-faint" />
                        <p className="text-xs mt-3 text-center text-text-faint">
                            No sessions yet.<br />Start a new research query.
                        </p>
                    </div>
                )}

                {sessions.map(session => (
                    <button
                        key={session.sessionId}
                        onClick={() => onSelectSession(session.sessionId)}
                        className={`w-full text-left px-3 py-2.5 rounded-md transition-all duration-200 group relative ${activeSessionId === session.sessionId
                                ? 'bg-bg-tertiary border-l-2 border-accent pl-[10px]'
                                : 'border-l-2 border-transparent hover:bg-bg-tertiary hover:border-accent-dim pl-[10px]'
                            }`}
                    >
                        <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0 flex-1">
                                <p className="text-text-warm text-[12px] font-body font-medium truncate">
                                    {session.title || 'New Research'}
                                </p>
                                <p className="text-text-faint text-[10px] font-body truncate mt-0.5">
                                    {session.lastMessage ? session.lastMessage.substring(0, 40) : '—'}
                                </p>
                            </div>
                            <div className="flex flex-col items-end gap-1 flex-shrink-0">
                                <span className="text-[9px] text-text-faint">{timeAgo(session.timestamp)}</span>
                                <button
                                    onClick={(e) => { e.stopPropagation(); deleteSession(session.sessionId); }}
                                    className="opacity-0 group-hover:opacity-100 p-0.5 text-error-red transition-opacity duration-200"
                                    title="Delete session"
                                >
                                    <Trash2 size={12} />
                                </button>
                            </div>
                        </div>
                    </button>
                ))}
            </div>

            {/* Footer */}
            <div className="px-5 py-4 border-t border-border-warm">
                <p className="text-[10px] text-center text-text-faint">CuraLink v1.0 · AI Research</p>
            </div>
        </aside>
    )
}
