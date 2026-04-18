export default function ResearchCard({ pub, index = 0 }) {
    if (!pub) return null
    const color = pub.source === 'PubMed' ? '#2e5b4f' : pub.source === 'OpenAlex' ? '#2a3a5c' : '#c8a96e'
    const authors = Array.isArray(pub.authors)
        ? pub.authors.slice(0, 2).join(', ') + (pub.authors.length > 2 ? ' et al.' : '')
        : pub.authors || 'Unknown'

    return (
        <div
            className="relative bg-surface-cont rounded-lg p-5 overflow-hidden card-hover mb-3 group cursor-pointer opacity-0 animate-fade-up"
            style={{ animationDelay: `${index * 80}ms`, animationFillMode: 'forwards' }}
        >
            <div className="absolute left-0 top-0 bottom-0 w-1" style={{ background: color }} />
            <div className="ml-3">
                <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-body uppercase tracking-wider px-2 py-0.5 rounded" style={{ background: color + '15', color }}>
                        {pub.source || 'Source'}
                    </span>
                    <span className="text-[10px] font-mono text-tertiary">{pub.year || ''}</span>
                </div>
                <h4 className="font-headline text-sm text-on-surface mb-1 leading-snug group-hover:text-primary transition-colors line-clamp-2">
                    {pub.title}
                </h4>
                <p className="text-tertiary font-body text-[11px] mb-2">{authors}</p>
                <p className="text-on-surface-var font-body text-[11px] leading-relaxed line-clamp-2 mb-3">
                    {pub.abstract || 'Abstract not available.'}
                </p>
                {pub.url && (
                    <a href={pub.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-primary text-[11px] font-body font-medium hover:underline">
                        Read Paper
                        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="transition-transform group-hover:translate-x-1"><path d="M5 12h14m-7-7l7 7-7 7" /></svg>
                    </a>
                )}
            </div>
        </div>
    )
}
