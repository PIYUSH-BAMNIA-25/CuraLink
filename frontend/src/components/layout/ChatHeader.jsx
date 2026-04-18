/**
 * CuraLink — ChatHeader
 * Top bar with context chip, expanded query indicator, and controls.
 */
import { Trash2 } from 'lucide-react';

export default function ChatHeader({ context, queryExpanded, onClearHistory, isConnected }) {
    return (
        <header
            className="sticky top-0 z-10 flex items-center justify-between px-6 h-[60px] min-h-[60px] border-b backdrop-blur-md"
            style={{ backgroundColor: 'rgba(15,17,23,0.85)', borderColor: 'var(--border-color)' }}
        >
            {/* ─── Left: Context Chip ───────────────────────── */}
            <div className="flex items-center gap-2">
                {context?.disease && (
                    <span
                        className="text-xs font-medium px-3 py-1 rounded-full"
                        style={{ backgroundColor: 'var(--accent-glow)', color: 'var(--accent-primary)', border: '1px solid var(--accent-secondary)' }}
                    >
                        {context.disease}
                    </span>
                )}
                {context?.intent && (
                    <span className="text-xs px-2 py-1 rounded" style={{ color: 'var(--text-muted)', backgroundColor: 'var(--bg-tertiary)' }}>
                        {context.intent.length > 30 ? context.intent.substring(0, 30) + '...' : context.intent}
                    </span>
                )}
            </div>

            {/* ─── Right: Controls ──────────────────────────── */}
            <div className="flex items-center gap-4">
                {queryExpanded && (
                    <span className="text-[11px] hidden lg:block max-w-[250px] truncate" style={{ color: 'var(--text-muted)' }}>
                        Query: {queryExpanded}
                    </span>
                )}

                <button
                    onClick={onClearHistory}
                    className="p-2 rounded-lg transition-colors duration-200"
                    style={{ color: 'var(--text-muted)' }}
                    onMouseEnter={(e) => { e.currentTarget.style.color = 'var(--error)'; e.currentTarget.style.backgroundColor = 'var(--bg-tertiary)'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--text-muted)'; e.currentTarget.style.backgroundColor = 'transparent'; }}
                    title="Clear conversation"
                >
                    <Trash2 size={16} />
                </button>

                {/* Status dot */}
                <div className="flex items-center gap-1.5">
                    <div
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: isConnected ? 'var(--success)' : 'var(--error)' }}
                    />
                    <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
                        {isConnected ? 'Connected' : 'Offline'}
                    </span>
                </div>
            </div>
        </header>
    );
}
