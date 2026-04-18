/**
 * CuraLink — ChatInput
 * Fixed bottom input bar with context chips, auto-resize textarea, and send button.
 */
import { useState, useRef, useEffect } from 'react';
import { ArrowUp, X, Loader2 } from 'lucide-react';

export default function ChatInput({ onSend, isLoading, context }) {
    const [message, setMessage] = useState('');
    const [disease, setDisease] = useState('');
    const [intent, setIntent] = useState('');
    const [editingDisease, setEditingDisease] = useState(false);
    const [editingIntent, setEditingIntent] = useState(false);
    const textareaRef = useRef(null);
    const diseaseRef = useRef(null);
    const intentRef = useRef(null);

    // Sync context from parent
    useEffect(() => {
        if (context?.disease && !disease) setDisease(context.disease);
        if (context?.intent && !intent) setIntent(context.intent);
    }, [context]); // eslint-disable-line react-hooks/exhaustive-deps

    // Focus editing inputs
    useEffect(() => { if (editingDisease) diseaseRef.current?.focus(); }, [editingDisease]);
    useEffect(() => { if (editingIntent) intentRef.current?.focus(); }, [editingIntent]);

    const handleSubmit = () => {
        if (!message.trim() || isLoading) return;
        onSend(message.trim(), disease.trim(), intent.trim(), '');
        setMessage('');
        if (textareaRef.current) {
            textareaRef.current.style.height = 'auto';
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSubmit();
        }
    };

    const handleInput = (e) => {
        e.target.style.height = 'auto';
        e.target.style.height = Math.min(e.target.scrollHeight, 140) + 'px';
    };

    const canSend = message.trim().length > 0 && !isLoading;

    return (
        <div className="border-t px-4 md:px-6 py-4" style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)' }}>
            <div className="max-w-[800px] mx-auto">

                {/* ─── Context Chips ─────────────────────────── */}
                <div className="flex flex-wrap items-center gap-2 mb-3">
                    {/* Disease chip */}
                    {editingDisease ? (
                        <input
                            ref={diseaseRef}
                            value={disease}
                            onChange={(e) => setDisease(e.target.value)}
                            onBlur={() => setEditingDisease(false)}
                            onKeyDown={(e) => { if (e.key === 'Enter') setEditingDisease(false); }}
                            placeholder="Condition..."
                            className="text-xs px-3 py-1 rounded-full outline-none"
                            style={{ backgroundColor: 'var(--accent-glow)', color: 'var(--accent-primary)', border: '1px solid var(--accent-primary)', maxWidth: '150px' }}
                        />
                    ) : disease ? (
                        <button
                            onClick={() => setEditingDisease(true)}
                            className="group flex items-center gap-1 text-xs px-3 py-1 rounded-full transition-all duration-200"
                            style={{ backgroundColor: 'var(--accent-glow)', color: 'var(--accent-primary)', border: '1px solid var(--accent-secondary)' }}
                        >
                            {disease}
                            <X size={10} className="opacity-50 group-hover:opacity-100" onClick={(e) => { e.stopPropagation(); setDisease(''); }} />
                        </button>
                    ) : (
                        <button
                            onClick={() => setEditingDisease(true)}
                            className="text-[11px] px-3 py-1 rounded-full transition-colors duration-200"
                            style={{ border: '1px dashed var(--text-muted)', color: 'var(--text-muted)' }}
                        >
                            + Condition
                        </button>
                    )}

                    {/* Intent chip */}
                    {editingIntent ? (
                        <input
                            ref={intentRef}
                            value={intent}
                            onChange={(e) => setIntent(e.target.value)}
                            onBlur={() => setEditingIntent(false)}
                            onKeyDown={(e) => { if (e.key === 'Enter') setEditingIntent(false); }}
                            placeholder="Intent..."
                            className="text-xs px-3 py-1 rounded-full outline-none"
                            style={{ backgroundColor: 'var(--bg-tertiary)', color: 'var(--text-primary)', border: '1px solid var(--accent-secondary)', maxWidth: '200px' }}
                        />
                    ) : intent ? (
                        <button
                            onClick={() => setEditingIntent(true)}
                            className="group flex items-center gap-1 text-xs px-3 py-1 rounded-full transition-all duration-200"
                            style={{ backgroundColor: 'var(--bg-tertiary)', color: 'var(--text-secondary)', border: '1px solid var(--border-color)' }}
                        >
                            {intent.length > 25 ? intent.substring(0, 25) + '...' : intent}
                            <X size={10} className="opacity-50 group-hover:opacity-100" onClick={(e) => { e.stopPropagation(); setIntent(''); }} />
                        </button>
                    ) : (
                        <button
                            onClick={() => setEditingIntent(true)}
                            className="text-[11px] px-3 py-1 rounded-full transition-colors duration-200"
                            style={{ border: '1px dashed var(--text-muted)', color: 'var(--text-muted)' }}
                        >
                            + Intent
                        </button>
                    )}
                </div>

                {/* ─── Input Area ────────────────────────────── */}
                <div
                    className="flex items-end gap-3 rounded-xl px-4 py-3 transition-all duration-200"
                    style={{ backgroundColor: 'var(--bg-tertiary)', border: '2px solid var(--border-color)' }}
                    onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--accent-primary)'; e.currentTarget.style.boxShadow = '0 0 0 3px var(--accent-glow)'; }}
                    onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) { e.currentTarget.style.borderColor = 'var(--border-color)'; e.currentTarget.style.boxShadow = 'none'; } }}
                >
                    <textarea
                        ref={textareaRef}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        onInput={handleInput}
                        onKeyDown={handleKeyDown}
                        placeholder="Ask about a condition, treatment, or research..."
                        rows={1}
                        className="flex-1 bg-transparent border-none outline-none resize-none text-[15px] leading-relaxed placeholder:italic"
                        style={{ color: 'var(--text-primary)', maxHeight: '140px' }}
                        disabled={isLoading}
                    />

                    <button
                        onClick={handleSubmit}
                        disabled={!canSend}
                        className="shrink-0 w-10 h-10 rounded-full flex items-center justify-center transition-all duration-200"
                        style={{
                            backgroundColor: canSend ? 'var(--accent-primary)' : 'var(--bg-secondary)',
                            color: canSend ? 'var(--bg-primary)' : 'var(--text-muted)',
                            cursor: canSend ? 'pointer' : 'not-allowed',
                        }}
                    >
                        {isLoading ? (
                            <Loader2 size={18} className="animate-spin" />
                        ) : (
                            <ArrowUp size={18} />
                        )}
                    </button>
                </div>

                {/* ─── Disclaimer ────────────────────────────── */}
                <p className="text-[10px] text-center mt-2.5 leading-tight" style={{ color: 'var(--text-muted)' }}>
                    CuraLink provides research information only. Always consult a medical professional.
                </p>
            </div>
        </div>
    );
}

/**
 * Fills the input from outside (welcome screen chips).
 * This is handled via the onSend callback directly from ChatPage.
 */
