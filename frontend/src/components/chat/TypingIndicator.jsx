export default function TypingIndicator() {
    return (
        <div className="flex items-center gap-3 opacity-0 animate-fade-up" style={{ animationFillMode: 'forwards' }}>
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center border border-primary/20 flex-shrink-0">
                <span className="font-headline text-xs text-primary">✦</span>
            </div>
            <div className="flex items-center gap-2">
                <div className="flex gap-1">
                    {[0, 150, 300].map(delay => (
                        <span
                            key={delay}
                            className="w-1.5 h-1.5 rounded-full bg-primary"
                            style={{ animation: `dotBounce 1.4s ease-in-out ${delay}ms infinite` }}
                        />
                    ))}
                </div>
                <span className="text-xs font-body text-tertiary italic">Curating sources...</span>
            </div>
        </div>
    )
}
