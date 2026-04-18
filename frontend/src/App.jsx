/**
 * CuraLink — App.jsx
 * Root: Landing ↔ Chat view switching with animated transitions.
 */
import { useState, useCallback } from 'react'
import { Toaster } from 'react-hot-toast'
import { ChatProvider } from './context/ChatContext'
import LandingPage from './pages/LandingPage'
import ChatPage from './pages/ChatPage'

export default function App() {
    const [view, setView] = useState('landing') // 'landing' | 'transitioning' | 'chat'
    const [initialQuery, setInitialQuery] = useState(null)

    const handleStartChat = useCallback((query, disease, intent) => {
        setInitialQuery({ query, disease, intent })
        setView('transitioning')
        // Delay to let landing fade out
        setTimeout(() => setView('chat'), 350)
    }, [])

    const handleBackToLanding = useCallback(() => {
        setView('landing')
        setInitialQuery(null)
    }, [])

    return (
        <ChatProvider>
            {view === 'chat' ? (
                <ChatPage initialQuery={initialQuery} onBack={handleBackToLanding} />
            ) : (
                <LandingPage
                    onStartChat={handleStartChat}
                    isTransitioning={view === 'transitioning'}
                />
            )}

            <Toaster
                position="top-right"
                toastOptions={{
                    duration: 4000,
                    style: {
                        background: '#1e1f26',
                        color: '#e2e2eb',
                        border: '1px solid #4d463a',
                        fontSize: '13px',
                        fontFamily: 'Manrope, sans-serif',
                    },
                    success: { iconTheme: { primary: '#e5c487', secondary: '#0c0e14' } },
                    error: { iconTheme: { primary: '#ffb4ab', secondary: '#0c0e14' } },
                }}
            />
        </ChatProvider>
    )
}
