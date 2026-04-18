import { useState } from 'react'
import { MapPin, Mail, ExternalLink, ChevronDown, ChevronUp } from 'lucide-react'

const STATUS_CONFIG = {
    RECRUITING: { dot: 'bg-pubmed-fg animate-pulse-dot', label: 'Recruiting', color: 'text-pubmed-fg' },
    ACTIVE_NOT_RECRUITING: { dot: 'bg-openalex-fg', label: 'Active', color: 'text-openalex-fg' },
    COMPLETED: { dot: 'bg-text-faint', label: 'Completed', color: 'text-text-faint' },
    default: { dot: 'bg-accent', label: 'Unknown', color: 'text-accent' },
}

export default function TrialCard({ trial }) {
    const [expanded, setExpanded] = useState(false)
    if (!trial) return null
    const cfg = STATUS_CONFIG[trial.status] || STATUS_CONFIG.default

    return (
        <div className="relative flex gap-0 bg-bg-secondary border border-border-warm rounded-lg overflow-hidden card-hover mb-3 animate-fade-up">
            {/* Rose left bar */}
            <div className="w-1 flex-shrink-0 bg-trial-fg" />

            <div className="flex-1 p-4">
                {/* Status row */}
                <div className="flex items-center gap-2 mb-2">
                    <span className={`w-2 h-2 rounded-full flex-shrink-0 ${cfg.dot}`} />
                    <span className={`text-[10px] font-body font-semibold tracking-widest uppercase ${cfg.color}`}>
                        {cfg.label}
                    </span>
                </div>

                {/* Title */}
                <h4 className="font-display text-[13px] font-semibold text-text-warm leading-snug mb-3 line-clamp-2">
                    {trial.title}
                </h4>

                {/* Meta */}
                <div className="space-y-1.5 mb-3">
                    {trial.location && trial.location !== 'Location not specified' && (
                        <div className="flex items-start gap-2 text-text-muted text-[11px] font-body">
                            <MapPin size={11} className="flex-shrink-0 mt-0.5 text-accent-dim" />
                            <span>{trial.location}</span>
                        </div>
                    )}
                    {trial.contact && trial.contact !== 'Contact not available' && (
                        <div className="flex items-start gap-2 text-text-muted text-[11px] font-body">
                            <Mail size={11} className="flex-shrink-0 mt-0.5 text-accent-dim" />
                            <span className="break-all">{trial.contact}</span>
                        </div>
                    )}
                </div>

                {/* Eligibility toggle */}
                {trial.eligibility && trial.eligibility !== 'Not specified' && (
                    <div className="mb-3">
                        <button
                            onClick={() => setExpanded(e => !e)}
                            className="flex items-center gap-1 text-accent text-[11px] font-body font-medium hover:underline"
                        >
                            {expanded ? <ChevronUp size={11} /> : <ChevronDown size={11} />}
                            {expanded ? 'Hide' : 'Show'} eligibility criteria
                        </button>
                        {expanded && (
                            <p className="mt-2 text-text-muted text-[11px] font-body leading-relaxed bg-bg-tertiary p-3 rounded border border-border-warm line-clamp-6 animate-fade-up">
                                {trial.eligibility}
                            </p>
                        )}
                    </div>
                )}

                {/* Link */}
                {trial.url && (
                    <a
                        href={trial.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-trial-fg text-[11px] font-body font-medium hover:underline"
                    >
                        View Trial <ExternalLink size={11} />
                    </a>
                )}
            </div>
        </div>
    )
}
