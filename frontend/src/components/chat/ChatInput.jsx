/**
 * CuraLink — ChatInput
 * Fixed bottom input with context chips, auto-resize textarea, send button.
 */
import { useState, useRef, useEffect } from 'react'
import { X } from 'lucide-react'

export default function ChatInput({ onSend, isLoading, context }) {
    const [input, setInput] = useState('')
    const [disease, setDisease] = useState('')
    const [intent, setIntent] = useState('')
    const textareaRef = useRef(null)

    // Sync context from parent
    useEffect(() => {
        if (context?.disease && !disease) setDisease(context.disease)
        if (context?.intent && !intent) setIntent(context.intent)
    }, [context]) // eslint-disable-line react-hooks/exhaustive-deps

    const handleAutoResize = (e) => {
        e.target.style.height = 'auto'
        e.target.style.height = Math.min(e.target.scrollHeight, 120) + 'px'
    }

    const handleSend = () => {
        if (!input.trim() || isLoading) return
        onSend(input.trim(), disease.trim(), intent.trim(), '')
        setInput('')
        if (textareaRef.current) textareaRef.current.style.height = 'auto'
    }

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault()
            handleSend()
        }
    }

    const canSend = input.trim().length > 0 && !isLoading

    return (
        <div className="border-t border-border-warm bg-bg-secondary px-4 py-4">
            <div className="max-w-3xl mx-auto">
                {/* Context chips */}
                {(disease || intent) && (
                    <div className="flex flex-wrap gap-2 mb-3">
                        {disease && (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-accent-glow border border-accent-dim rounded-full text-accent text-[11px] font-body">
                                {disease}
                                <button onClick={() => setDisease('')} className="text-accent-dim hover:text-accent"><X size={10} /></button>
                            </span>
                        )}
                        {intent && (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-bg-tertiary border border-border-warm rounded-full text-text-muted text-[11px] font-body">
                                {intent.length > 25 ? intent.substring(0, 25) + '...' : intent}
                                <button onClick={() => setIntent('')} className="text-text-faint hover:text-text-muted"><X size={10} /></button>
                            </span>
                        )}
                    </div>
                )}

                {/* Input box */}
                <div className="flex items-end gap-3 bg-bg-tertiary border border-border-warm rounded-xl px-4 py-3 gold-border-focus transition-all duration-200">
                    <textarea
                        ref={textareaRef}
                        value={input}
                        onChange={e => setInput(e.target.value)}
                        onInput={handleAutoResize}
                        onKeyDown={handleKeyDown}
                        placeholder="Ask about a condition, treatment, or research..."
                        rows={1}
                        disabled={isLoading}
                        className="flex-1 bg-transparent text-text-warm font-body text-sm placeholder-text-faint resize-none outline-none leading-relaxed placeholder:italic"
                        style={{ maxHeight: '120px', overflowY: 'auto' }}
                    />
                    <button
                        onClick={handleSend}
                        disabled={!canSend}
                        className="w-9 h-9 rounded-full bg-accent hover:bg-accent-dim disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center flex-shrink-0 transition-all duration-200 shadow-gold"
                    >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#0F1117" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <line x1="12" y1="19" x2="12" y2="5" /><polyline points="5 12 12 5 19 12" />
                        </svg>
                    </button>
                </div>

                <p className="text-center text-text-faint text-[10px] font-body mt-2">
                    CuraLink provides research information only. Always consult a medical professional.
                </p>
            </div>
        </div>
    )
}
