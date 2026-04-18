import { ExternalLink } from 'lucide-react'

const SOURCE_STYLES = {
    PubMed: { bar: '#6BCB8B', badge: 'bg-pubmed-bg text-pubmed-fg' },
    OpenAlex: { bar: '#7BA8E8', badge: 'bg-openalex-bg text-openalex-fg' },
    default: { bar: '#C8A96E', badge: 'bg-accent-glow text-accent' },
}

export default function ResearchCard({ pub }) {
    if (!pub) return null
    const style = SOURCE_STYLES[pub.source] || SOURCE_STYLES.default
    const authors = Array.isArray(pub.authors)
        ? pub.authors.slice(0, 2).join(', ') + (pub.authors.length > 2 ? ' et al.' : '')
        : pub.authors || 'Unknown authors'

    return (
        <div className="relative flex gap-0 bg-bg-secondary border border-border-warm rounded-lg overflow-hidden card-hover mb-3 animate-fade-up">
            {/* Colored left bar */}
            <div className="w-1 flex-shrink-0" style={{ backgroundColor: style.bar }} />

            <div className="flex-1 p-4">
                {/* Top row */}
                <div className="flex items-start justify-between gap-3 mb-2">
                    <span className={`text-[10px] font-body font-semibold tracking-widest uppercase px-2 py-0.5 rounded ${style.badge}`}>
                        {pub.source}
                    </span>
                    <span className="text-text-faint font-mono text-xs flex-shrink-0">{pub.year}</span>
                </div>

                {/* Title */}
                <h4 className="font-display text-[13px] font-semibold text-text-warm leading-snug mb-1 line-clamp-2">
                    {pub.title}
                </h4>

                {/* Authors */}
                <p className="text-text-faint font-body text-[11px] mb-2">{authors}</p>

                {/* Abstract */}
                <p className="text-text-muted font-body text-[12px] leading-relaxed line-clamp-3 mb-3">
                    {pub.abstract || 'Abstract not available.'}
                </p>

                {/* Link */}
                {pub.url && (
                    <a
                        href={pub.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-accent text-[11px] font-body font-medium hover:underline"
                    >
                        Read Paper <ExternalLink size={11} />
                    </a>
                )}
            </div>
        </div>
    )
}
