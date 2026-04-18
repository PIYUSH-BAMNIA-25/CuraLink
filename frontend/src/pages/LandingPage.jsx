/**
 * CuraLink — LandingPage
 * Centered hero with animated entrance, editable disease chip, example queries.
 */
import { useState, useRef, useEffect } from 'react'

const EXAMPLES = [
    { label: "Parkinson's treatments", query: "Latest treatments for Parkinson's", disease: 'parkinson', intent: 'treatment options' },
    { label: 'Diabetes trials', query: 'Clinical trials for diabetes type 2', disease: 'diabetes', intent: 'clinical trials' },
    { label: "Alzheimer's research", query: "Recent Alzheimer's research findings", disease: 'alzheimer', intent: 'recent research' },
    { label: 'Heart disease', query: 'Heart disease prevention studies', disease: 'heart disease', intent: 'prevention' },
]

export default function LandingPage({ onStartChat, isTransitioning }) {
    const [disease, setDisease] = useState('')
    const [editingDisease, setEditingDisease] = useState(false)
    const inputRef = useRef(null)
    const diseaseRef = useRef(null)

    useEffect(() => { if (editingDisease) diseaseRef.current?.focus() }, [editingDisease])

    const handleSend = () => {
        const text = inputRef.current?.value?.trim()
        if (!text) return
        onStartChat(text, disease, '')
    }

    const handleExample = (ex) => {
        onStartChat(ex.query, ex.disease, ex.intent)
    }

    // Stagger delays for entrance animation
    const d = (i) => ({ animationDelay: `${i * 80}ms` })

    return (
        <div className={`flex flex-col min-h-screen relative z-10 ${isTransitioning ? 'pointer-events-none' : ''}`}>
            {/* Ambient glow */}
            <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-primary/5 rounded-full blur-[120px] pointer-events-none z-0" />

            {/* Nav */}
            <nav className="flex justify-between items-center px-8 h-20 w-full absolute top-0 z-50">
                <div className="text-2xl font-headline italic text-primary drop-shadow-[0_0_10px_rgba(200,169,110,0.3)]">CuraLink</div>
                <button onClick={() => onStartChat('', '', '')} className="bg-primary/10 hover:bg-primary/20 text-primary px-6 py-2 rounded-full font-body text-sm uppercase tracking-widest transition-all duration-300">
                    New Research
                </button>
            </nav>

            {/* Main */}
            <main className="flex-1 flex flex-col items-center justify-center px-4 relative z-10 w-full max-w-4xl mx-auto mt-20">
                {/* Monogram */}
                <div className={`w-20 h-20 rounded-full border border-primary/20 flex items-center justify-center mb-8 relative group opacity-0 ${isTransitioning ? 'animate-fade-out' : 'animate-scale-in'}`} style={d(0)}>
                    <div className="absolute inset-0 rounded-full bg-primary/5 ghost-shadow group-hover:ghost-shadow-strong transition-all duration-500" />
                    <span className="font-headline text-4xl text-primary drop-shadow-[0_0_8px_rgba(229,196,135,0.4)]">C</span>
                </div>

                {/* Headline */}
                <h1 className={`font-headline text-5xl md:text-6xl text-on-surface mb-4 text-center tracking-tight opacity-0 ${isTransitioning ? 'animate-fade-out' : 'animate-fade-up'}`} style={d(1)}>
                    Your Medical Research Companion
                </h1>

                {/* Subtitle */}
                <p className={`text-on-surface-var text-lg md:text-xl font-body max-w-2xl text-center mb-12 opacity-0 ${isTransitioning ? 'animate-fade-out' : 'animate-fade-up'}`} style={d(2)}>
                    Synthesize peer-reviewed literature, track clinical trials, and explore medical intelligence with precision.
                </p>

                {/* Search Plinth */}
                <div className={`w-full max-w-[640px] bg-surface-highest rounded-full p-2 flex items-center gap-3 relative ghost-shadow transition-all duration-300 focus-within:ghost-shadow-strong ring-1 ring-outline-var/15 opacity-0 ${isTransitioning ? 'animate-fade-out' : 'animate-fade-up'}`} style={d(3)}>
                    {/* Disease chip */}
                    {editingDisease ? (
                        <input
                            ref={diseaseRef}
                            value={disease}
                            onChange={(e) => setDisease(e.target.value)}
                            onBlur={() => setEditingDisease(false)}
                            onKeyDown={(e) => { if (e.key === 'Enter') setEditingDisease(false) }}
                            placeholder="Type disease..."
                            className="bg-surface-high text-primary px-4 py-2 rounded-full text-sm font-body ml-2 border-none focus:ring-1 focus:ring-primary/30 w-36 outline-none"
                        />
                    ) : (
                        <button
                            onClick={() => setEditingDisease(true)}
                            className="bg-surface-high text-primary px-4 py-2 rounded-full text-sm font-body flex items-center gap-2 whitespace-nowrap ml-2 hover:bg-primary/10 transition-colors"
                        >
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 14.5v-5l-3 3m7-6l-4 4m1-7v5l3-3" /></svg>
                            {disease || 'Disease'}
                        </button>
                    )}

                    {/* Input */}
                    <input
                        ref={inputRef}
                        className="flex-1 bg-transparent border-none text-on-surface placeholder:text-on-surface-var/50 focus:ring-0 font-body text-base w-full min-w-0 outline-none"
                        placeholder={disease ? 'Now describe what you want to know...' : 'Ask about a condition, treatment, or research...'}
                        onKeyDown={(e) => { if (e.key === 'Enter') handleSend() }}
                    />

                    {/* Send */}
                    <button
                        onClick={handleSend}
                        className="w-12 h-12 rounded-full bg-primary text-on-primary flex items-center justify-center hover:bg-primary-dim transition-all duration-200 flex-shrink-0"
                    >
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <line x1="12" y1="19" x2="12" y2="5" /><polyline points="5 12 12 5 19 12" />
                        </svg>
                    </button>
                </div>

                {/* Example chips */}
                <div className={`flex flex-wrap justify-center gap-3 mt-10 w-full max-w-3xl opacity-0 ${isTransitioning ? 'animate-fade-out' : 'animate-fade-up'}`} style={d(4)}>
                    {EXAMPLES.map((ex) => (
                        <button
                            key={ex.label}
                            onClick={() => handleExample(ex)}
                            className="bg-surface-cont text-on-surface-var px-5 py-2 rounded-full text-sm font-body hover:bg-primary/10 hover:text-primary transition-colors border border-outline-var/15"
                        >
                            {ex.label}
                        </button>
                    ))}
                </div>
            </main>

            {/* Footer */}
            <footer className={`w-full py-8 text-center text-on-surface-var/40 text-xs font-body uppercase tracking-widest relative z-10 opacity-0 ${isTransitioning ? 'animate-fade-out' : 'animate-fade-up'}`} style={d(5)}>
                Powered by PubMed · OpenAlex · ClinicalTrials.gov
            </footer>
        </div>
    )
}
