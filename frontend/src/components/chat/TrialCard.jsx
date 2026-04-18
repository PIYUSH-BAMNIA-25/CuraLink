import { useState } from 'react'

export default function TrialCard({ trial, index = 0 }) {
    const [expanded, setExpanded] = useState(false)
    if (!trial) return null
    const isRecruiting = (trial.status || '').toUpperCase().includes('RECRUIT')

    return (
        <div
            className="relative bg-surface-cont rounded-lg p-5 overflow-hidden card-hover mb-3 group cursor-pointer opacity-0 animate-fade-up"
            style={{ animationDelay: `${index * 80}ms`, animationFillMode: 'forwards' }}
        >
            <div className="absolute left-0 top-0 bottom-0 w-1 bg-trial" />
            <div className="ml-3">
                <div className="flex items-center gap-2 mb-2">
                    <span className="text-[10px] font-body text-trial uppercase tracking-wider bg-trial/10 px-2 py-0.5 rounded">ClinicalTrials.gov</span>
                    <div className="flex items-center gap-1 bg-surface-low px-2 py-0.5 rounded-full border border-outline-var/10">
                        <span className={`w-1.5 h-1.5 rounded-full ${isRecruiting ? 'bg-emerald-500 animate-pulse' : 'bg-tertiary'}`} />
                        <span className="text-[9px] text-tertiary uppercase tracking-wider">{trial.status || 'Unknown'}</span>
                    </div>
                </div>
                <h4 className="font-headline text-sm text-on-surface mb-1 leading-snug group-hover:text-primary transition-colors line-clamp-2">
                    {trial.title}
                </h4>
                <p className="text-tertiary font-body text-[11px] mb-2">
                    {trial.sponsor || ''} {trial.nctId ? `· ${trial.nctId}` : ''}
                </p>
                {trial.location && trial.location !== 'Location not specified' && (
                    <p className="text-on-surface-var font-body text-[11px] mb-2 flex items-center gap-1">
                        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-tertiary flex-shrink-0"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" /><circle cx="12" cy="10" r="3" /></svg>
                        {trial.location}
                    </p>
                )}

                {/* Eligibility toggle */}
                {trial.eligibility && trial.eligibility !== 'Not specified' && (
                    <div className="mb-2">
                        <button
                            onClick={(e) => { e.stopPropagation(); setExpanded(v => !v) }}
                            className="text-primary text-[11px] font-body font-medium hover:underline"
                        >
                            {expanded ? '▴ Hide' : '▾ Show'} eligibility
                        </button>
                        {expanded && (
                            <p className="mt-2 text-on-surface-var text-[11px] font-body leading-relaxed bg-surface-low p-3 rounded border border-outline-var/10 line-clamp-6 opacity-0 animate-fade-up" style={{ animationFillMode: 'forwards' }}>
                                {trial.eligibility}
                            </p>
                        )}
                    </div>
                )}

                {trial.url && (
                    <a href={trial.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-primary text-[11px] font-body font-medium hover:underline">
                        View Trial
                        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="transition-transform group-hover:translate-x-1"><path d="M5 12h14m-7-7l7 7-7 7" /></svg>
                    </a>
                )}
            </div>
        </div>
    )
}
