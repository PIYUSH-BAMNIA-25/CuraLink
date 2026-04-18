import { useChatContext } from '../../context/ChatContext'

function timeAgo(d) {
    if (!d) return ''
    const s = Math.floor((Date.now() - new Date(d).getTime()) / 1000)
    if (s < 60) return 'Just now'
    if (s < 3600) return `${Math.floor(s / 60)}m ago`
    if (s < 86400) return `${Math.floor(s / 3600)}h ago`
    return `${Math.floor(s / 86400)}d ago`
}

export default function Sidebar({ onSelectSession, onNewSession, activeSessionId }) {
    const { sessions, deleteSession } = useChatContext()

    return (
        <nav className="hidden md:flex flex-col h-screen w-80 bg-surface-lowest border-r border-surface-low py-8 gap-6 overflow-y-auto flex-shrink-0">
            {/* Logo */}
            <div className="px-8">
                <h1 className="font-headline text-primary text-2xl italic tracking-tight drop-shadow-[0_0_10px_rgba(200,169,110,0.3)]">CuraLink</h1>
                <p className="font-body text-tertiary text-xs tracking-wider mt-1">Medical Intelligence</p>
            </div>

            {/* New Research */}
            <div className="px-6 mt-2">
                <button
                    onClick={onNewSession}
                    className="w-full py-2.5 px-5 rounded-full bg-transparent border border-outline-var/30 text-primary font-body text-sm flex items-center justify-center gap-2 hover:bg-primary/5 transition-all duration-300 ghost-shadow group"
                >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="group-hover:scale-110 transition-transform"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>
                    New Research
                </button>
            </div>

            {/* Section Label */}
            <div className="px-8 mt-4">
                <h2 className="text-tertiary text-[10px] font-body uppercase tracking-widest opacity-60">Recent Sessions</h2>
            </div>

            {/* Session List */}
            <div className="flex-1 px-3 space-y-0.5 overflow-y-auto">
                {sessions.length === 0 && (
                    <div className="flex flex-col items-center py-12 px-4">
                        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#998f81" strokeWidth="1.5" opacity="0.4"><path d="M4 19.5A2.5 2.5 0 016.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z" /></svg>
                        <p className="text-xs mt-3 text-center text-tertiary/40 font-body">No sessions yet.<br />Start a research query.</p>
                    </div>
                )}
                {sessions.map(s => {
                    const isActive = s.sessionId === activeSessionId
                    return (
                        <button
                            key={s.sessionId}
                            onClick={() => onSelectSession(s.sessionId)}
                            className={`w-full text-left px-4 py-2.5 rounded-lg transition-all duration-200 group relative ${isActive
                                    ? 'bg-primary/5 border-l-2 border-primary ghost-shadow'
                                    : 'border-l-2 border-transparent hover:bg-surface-cont hover:border-primary/40'
                                }`}
                        >
                            <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0 flex-1">
                                    <p className={`text-[12px] font-body font-medium truncate ${isActive ? 'text-primary' : 'text-on-surface-var'}`}>
                                        {s.title || 'New Research'}
                                    </p>
                                    <p className="text-[10px] text-tertiary/60 font-body truncate mt-0.5">
                                        {s.lastMessage ? s.lastMessage.substring(0, 40) : '—'}
                                    </p>
                                </div>
                                <div className="flex flex-col items-end gap-1 flex-shrink-0">
                                    <span className="text-[9px] text-tertiary/40">{timeAgo(s.timestamp)}</span>
                                    <button
                                        onClick={(e) => { e.stopPropagation(); deleteSession(s.sessionId) }}
                                        className="opacity-0 group-hover:opacity-100 p-0.5 text-error transition-opacity duration-200"
                                    >
                                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 6h18M8 6V4h8v2m-9 0v14h10V6" /></svg>
                                    </button>
                                </div>
                            </div>
                        </button>
                    )
                })}
            </div>

            {/* Footer */}
            <div className="mt-auto px-8 pt-4 border-t border-surface-low">
                <p className="text-[10px] text-tertiary/40 font-body uppercase tracking-widest text-center">CuraLink v1.0</p>
            </div>
        </nav>
    )
}
