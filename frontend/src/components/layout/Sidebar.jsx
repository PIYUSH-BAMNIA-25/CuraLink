/**
 * CuraLink — Sidebar
 * Left panel with logo, new session button, and session history list.
 */
import { Plus, Trash2, ScrollText } from 'lucide-react';
import { useChatContext } from '../../context/ChatContext';

function timeAgo(dateStr) {
    if (!dateStr) return '';
    const seconds = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000);
    if (seconds < 60) return 'Just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    return `${Math.floor(seconds / 86400)}d ago`;
}

export default function Sidebar({ onSelectSession, onNewSession, activeSessionId }) {
    const { sessions, deleteSession } = useChatContext();

    return (
        <aside className="hidden md:flex flex-col w-[280px] min-w-[280px] h-screen border-r"
            style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)' }}>

            {/* ─── Logo ─────────────────────────────────────── */}
            <div className="px-5 pt-6 pb-4">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg flex items-center justify-center font-display text-xl font-bold"
                        style={{ backgroundColor: 'var(--accent-glow)', color: 'var(--accent-primary)', border: '1px solid var(--accent-secondary)' }}>
                        C
                    </div>
                    <div>
                        <h1 className="font-display text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
                            CuraLink
                        </h1>
                        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Medical Research AI</p>
                    </div>
                </div>
            </div>

            {/* ─── New Session Button ───────────────────────── */}
            <div className="px-4 pb-4">
                <button
                    onClick={onNewSession}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 hover:shadow-gold-glow"
                    style={{
                        border: '1px solid var(--accent-primary)',
                        color: 'var(--accent-primary)',
                        backgroundColor: 'transparent',
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'var(--accent-primary)'; e.currentTarget.style.color = 'var(--bg-primary)'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; e.currentTarget.style.color = 'var(--accent-primary)'; }}
                >
                    <Plus size={16} />
                    New Research
                </button>
            </div>

            {/* ─── Section Label ────────────────────────────── */}
            <div className="px-5 pb-2">
                <span className="text-[10px] font-semibold uppercase tracking-widest" style={{ color: 'var(--text-muted)' }}>
                    Recent Sessions
                </span>
            </div>

            {/* ─── Sessions List ────────────────────────────── */}
            <div className="flex-1 overflow-y-auto px-2 space-y-0.5">
                {sessions.length === 0 && (
                    <div className="flex flex-col items-center justify-center py-12 px-4">
                        <ScrollText size={28} style={{ color: 'var(--text-muted)' }} />
                        <p className="text-xs mt-3 text-center" style={{ color: 'var(--text-muted)' }}>
                            No sessions yet.
                            <br />Start a new research query.
                        </p>
                    </div>
                )}

                {sessions.map((session) => {
                    const isActive = session.sessionId === activeSessionId;
                    return (
                        <div
                            key={session.sessionId}
                            onClick={() => onSelectSession(session.sessionId)}
                            className="group relative flex items-start gap-3 px-3 py-3 rounded-lg cursor-pointer transition-all duration-200"
                            style={{
                                backgroundColor: isActive ? 'var(--bg-tertiary)' : 'transparent',
                                borderLeft: isActive ? '2px solid var(--accent-primary)' : '2px solid transparent',
                            }}
                            onMouseEnter={(e) => { if (!isActive) e.currentTarget.style.backgroundColor = 'rgba(30,37,53,0.5)'; e.currentTarget.style.borderLeftColor = 'var(--accent-primary)'; }}
                            onMouseLeave={(e) => { if (!isActive) e.currentTarget.style.backgroundColor = 'transparent'; if (!isActive) e.currentTarget.style.borderLeftColor = 'transparent'; }}
                        >
                            <div className="flex-1 min-w-0">
                                <p className="text-sm truncate font-medium" style={{ color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)' }}>
                                    {session.title || 'New Research'}
                                </p>
                                <p className="text-xs mt-0.5 truncate" style={{ color: 'var(--text-muted)' }}>
                                    {session.lastMessage ? session.lastMessage.substring(0, 40) : 'No messages'}
                                </p>
                            </div>
                            <div className="flex flex-col items-end gap-1">
                                <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
                                    {timeAgo(session.timestamp)}
                                </span>
                                <button
                                    onClick={(e) => { e.stopPropagation(); deleteSession(session.sessionId); }}
                                    className="opacity-0 group-hover:opacity-100 p-1 rounded transition-opacity duration-200"
                                    style={{ color: 'var(--error)' }}
                                    title="Delete session"
                                >
                                    <Trash2 size={13} />
                                </button>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* ─── Footer ───────────────────────────────────── */}
            <div className="px-5 py-4 border-t" style={{ borderColor: 'var(--border-color)' }}>
                <p className="text-[10px] text-center" style={{ color: 'var(--text-muted)' }}>
                    CuraLink v1.0 · AI Research
                </p>
            </div>
        </aside>
    );
}
