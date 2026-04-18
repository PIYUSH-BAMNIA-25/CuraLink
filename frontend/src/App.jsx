/**
 * CuraLink — App.jsx
 * Both views always rendered in DOM. CSS transitions handle smooth switching.
 */
import { useState, useCallback } from 'react'
import { Toaster } from 'react-hot-toast'
import { ChatProvider } from './context/ChatContext'
import LandingPage from './pages/LandingPage'
import ChatPage from './pages/ChatPage'

export default function App() {
    const [view, setView] = useState('landing') // 'landing' | 'chat'
    const [initialQuery, setInitialQuery] = useState(null)

    const handleStartChat = useCallback((query, disease, intent) => {
        setInitialQuery({ query, disease, intent, _ts: Date.now() })
        setView('chat')
    }, [])

    const handleBackToLanding = useCallback(() => {
        setView('landing')
        setInitialQuery(null)
    }, [])

    return (
        <ChatProvider>
            <div className="relative w-full h-screen overflow-hidden">
                {/* Landing — always mounted, fades via CSS */}
                <div
                    className="absolute inset-0 z-10 transition-all duration-500 ease-out"
                    style={{
                        opacity: view === 'landing' ? 1 : 0,
                        transform: view === 'landing' ? 'scale(1)' : 'scale(0.97)',
                        pointerEvents: view === 'landing' ? 'auto' : 'none',
                    }}
                >
                    <LandingPage onStartChat={handleStartChat} />
                </div>

                {/* Chat — always mounted, slides in via CSS */}
                <div
                    className="absolute inset-0 z-20 transition-all duration-500 ease-out"
                    style={{
                        opacity: view === 'chat' ? 1 : 0,
                        transform: view === 'chat' ? 'translateX(0)' : 'translateX(30px)',
                        pointerEvents: view === 'chat' ? 'auto' : 'none',
                    }}
                >
                    <ChatPage
                        initialQuery={initialQuery}
                        onBack={handleBackToLanding}
                        isActive={view === 'chat'}
                    />
                </div>
            </div>

            <Toaster
                position="top-right"
                toastOptions={{
                    duration: 4000,
                    style: {
                        background: '#1e1f26', color: '#e2e2eb',
                        border: '1px solid #4d463a', fontSize: '13px',
                        fontFamily: 'Manrope, sans-serif',
                    },
                }}
            />
        </ChatProvider>
    )
}
