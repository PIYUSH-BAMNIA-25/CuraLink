/**
 * CuraLink — TrialCard
 * Clinical trial card with status badge, location, contact, and collapsible eligibility.
 */
import { useState } from 'react';
import { MapPin, Mail, ChevronDown, ChevronUp, ExternalLink } from 'lucide-react';

const STATUS_STYLES = {
    RECRUITING: { color: 'var(--success)', label: 'Recruiting', pulse: true },
    ACTIVE_NOT_RECRUITING: { color: 'var(--openalex-text)', label: 'Active', pulse: false },
    COMPLETED: { color: 'var(--text-muted)', label: 'Completed', pulse: false },
};

export default function TrialCard({ trial }) {
    const [showEligibility, setShowEligibility] = useState(false);

    if (!trial) return null;
    const status = STATUS_STYLES[trial.status] || STATUS_STYLES.COMPLETED;

    return (
        <div
            className="group flex gap-0 rounded-lg overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card-hover"
            style={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-color)' }}
        >
            {/* Left burgundy bar */}
            <div className="w-1 min-w-[4px] shrink-0" style={{ backgroundColor: 'var(--trial-text)' }} />

            <div className="flex-1 p-4 min-w-0">
                {/* Status badge */}
                <div className="flex items-center gap-2 mb-2">
                    <div className="flex items-center gap-1.5">
                        <div
                            className={`w-2 h-2 rounded-full ${status.pulse ? 'animate-pulse-gold' : ''}`}
                            style={{ backgroundColor: status.color }}
                        />
                        <span className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: status.color }}>
                            {status.label}
                        </span>
                    </div>
                    <span className="text-[10px] px-2 py-0.5 rounded" style={{ backgroundColor: 'var(--trial-tag)', color: 'var(--trial-text)' }}>
                        Clinical Trial
                    </span>
                </div>

                {/* Title */}
                <h4 className="font-display text-[15px] font-bold leading-snug line-clamp-2 mb-2"
                    style={{ color: 'var(--text-primary)' }}>
                    {trial.title}
                </h4>

                {/* Location */}
                {trial.location && trial.location !== 'Location not specified' && (
                    <div className="flex items-center gap-1.5 mb-1.5">
                        <MapPin size={12} style={{ color: 'var(--text-muted)' }} />
                        <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>{trial.location}</span>
                    </div>
                )}

                {/* Contact */}
                {trial.contact && trial.contact !== 'Contact not available' && (
                    <div className="flex items-center gap-1.5 mb-2">
                        <Mail size={12} style={{ color: 'var(--text-muted)' }} />
                        <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>{trial.contact}</span>
                    </div>
                )}

                {/* Eligibility (collapsible) */}
                {trial.eligibility && trial.eligibility !== 'Not specified' && (
                    <div className="mb-3">
                        <button
                            onClick={() => setShowEligibility(!showEligibility)}
                            className="flex items-center gap-1 text-xs font-medium transition-colors duration-200"
                            style={{ color: 'var(--text-muted)' }}
                        >
                            {showEligibility ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                            Eligibility Criteria
                        </button>
                        {showEligibility && (
                            <p className="mt-2 text-xs leading-relaxed whitespace-pre-line animate-fade-in"
                                style={{ color: 'var(--text-secondary)', paddingLeft: '1rem', borderLeft: '1px solid var(--border-color)' }}>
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
                        className="inline-flex items-center gap-1.5 text-xs font-medium transition-colors duration-200"
                        style={{ color: 'var(--accent-primary)' }}
                        onMouseEnter={(e) => { e.currentTarget.style.color = 'var(--text-primary)'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--accent-primary)'; }}
                    >
                        View Trial <ExternalLink size={12} />
                    </a>
                )}
            </div>
        </div>
    );
}
