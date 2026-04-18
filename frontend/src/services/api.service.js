/**
 * CuraLink — API Service Layer
 * Axios wrapper with interceptors. Never throws — always returns { data, error }.
 */
import axios from 'axios';

const api = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api',
    timeout: 30000,
    headers: { 'Content-Type': 'application/json' },
});

// Dev request logger
api.interceptors.request.use((config) => {
    if (import.meta.env.DEV) {
        console.log(`[API] ${config.method?.toUpperCase()} ${config.url}`);
    }
    return config;
});

// Error interceptor
api.interceptors.response.use(
    (response) => response,
    (error) => {
        const message = error.response?.data?.error
            || error.message
            || 'An unexpected error occurred';
        return Promise.reject({ message, status: error.response?.status });
    }
);

export async function sendMessage({ message, sessionId, disease, intent, location }) {
    try {
        const { data } = await api.post('/chat/message', {
            message, sessionId, disease, intent, location,
        });
        return { data, error: null };
    } catch (err) {
        return { data: null, error: err.message || 'Failed to send message' };
    }
}

export async function getHistory(sessionId) {
    try {
        const { data } = await api.get(`/chat/history/${sessionId}`);
        return { data, error: null };
    } catch (err) {
        return { data: null, error: err.message || 'Failed to load history' };
    }
}

export async function clearHistory(sessionId) {
    try {
        const { data } = await api.delete(`/chat/history/${sessionId}`);
        return { data, error: null };
    } catch (err) {
        return { data: null, error: err.message || 'Failed to clear history' };
    }
}
