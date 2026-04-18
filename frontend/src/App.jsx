/**
 * CuraLink — App.jsx
 * Root component: router + context + toast provider.
 */
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { ChatProvider } from './context/ChatContext';
import ChatPage from './pages/ChatPage';

export default function App() {
    return (
        <ChatProvider>
            <BrowserRouter>
                <Routes>
                    <Route path="/" element={<ChatPage />} />
                </Routes>
            </BrowserRouter>

            <Toaster
                position="top-right"
                toastOptions={{
                    duration: 4000,
                    style: {
                        background: '#161B27',
                        color: '#E8E0D0',
                        border: '1px solid #2A2420',
                        fontSize: '14px',
                        fontFamily: '"DM Sans", sans-serif',
                    },
                    success: {
                        iconTheme: { primary: '#C8A96E', secondary: '#0F1117' },
                    },
                    error: {
                        iconTheme: { primary: '#E8566A', secondary: '#0F1117' },
                    },
                }}
            />
        </ChatProvider>
    );
}
