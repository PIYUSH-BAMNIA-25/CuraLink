export default function TypingIndicator() {
    return (
        <div className="flex items-start gap-3 mb-4 animate-fade-up">
            <div className="w-7 h-7 rounded-full bg-bg-secondary border border-border-warm flex items-center justify-center flex-shrink-0">
                <span className="font-display text-[10px] text-accent font-bold">C</span>
            </div>
            <div className="bg-bg-secondary border border-border-warm rounded-2xl rounded-tl-none px-4 py-3 flex items-center gap-1.5">
                {[0, 1, 2].map(i => (
                    <span
                        key={i}
                        className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse-dot"
                        style={{ animationDelay: `${i * 0.2}s` }}
                    />
                ))}
            </div>
        </div>
    )
}
