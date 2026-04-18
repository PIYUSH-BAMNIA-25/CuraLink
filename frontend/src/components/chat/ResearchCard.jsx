/**
 * CuraLink — ResearchCard
 * Displays a publication like a journal entry — not a dashboard tile.
 */
import { ExternalLink } from 'lucide-react';

const SOURCE_STYLES = {
    PubMed: { bar: 'var(--pubmed-text)', bg: 'var(--pubmed-tag)', text: 'var(--pubmed-text)' },
    OpenAlex: { bar: 'var(--openalex-text)', bg: 'var(--openalex-tag)', text: 'var(--openalex-text)' },
};

export default function ResearchCard({ publication }) {
    const p = publication;
    if (!p) return null;

    const style = SOURCE_STYLES[p.source] || SOURCE_STYLES.OpenAlex;
    const authors = formatAuthors(p.authors);

    return (
        <div
            className="group flex gap-0 rounded-lg overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card-hover cursor-default"
            style={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-color)' }}
        >
            {/* Left color bar */}
            <div className="w-1 min-w-[4px] shrink-0" style={{ backgroundColor: style.bar }} />

            <div className="flex-1 p-4 min-w-0">
                {/* Top: source badge + year */}
                <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded"
                        style={{ backgroundColor: style.bg, color: style.text }}>
                        {p.source}
                    </span>
                    {p.year && (
                        <span className="text-[10px] px-2 py-0.5 rounded" style={{ backgroundColor: 'var(--bg-tertiary)', color: 'var(--text-muted)' }}>
                            {p.year}
                        </span>
                    )}
                </div>

                {/* Title */}
                <h4 className="font-display text-[15px] font-bold leading-snug line-clamp-2 mb-1.5"
                    style={{ color: 'var(--text-primary)' }}>
                    {p.title}
                </h4>

                {/* Authors */}
                <p className="text-xs mb-2 truncate" style={{ color: 'var(--text-muted)' }}>
                    {authors}
                </p>

                {/* Abstract */}
                <p className="text-[13px] leading-relaxed line-clamp-3 mb-3" style={{ color: 'var(--text-secondary)' }}>
                    {p.abstract || 'No abstract available.'}
                </p>

                {/* Link */}
                {p.url && (
                    <a
                        href={p.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-medium transition-colors duration-200"
                        style={{ color: 'var(--accent-primary)' }}
                        onMouseEnter={(e) => { e.currentTarget.style.color = 'var(--text-primary)'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--accent-primary)'; }}
                    >
                        Read Paper <ExternalLink size={12} />
                    </a>
                )}
            </div>
        </div>
    );
}

function formatAuthors(authors) {
    if (!Array.isArray(authors) || authors.length === 0) return 'Unknown Authors';
    if (authors.length <= 2) return authors.join(', ');
    return `${authors[0]}, ${authors[1]} et al.`;
}
