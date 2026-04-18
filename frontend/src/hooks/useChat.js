import { useState, useCallback, useRef } from 'react'
import * as api from '../services/api.service'

const STORAGE_KEY = 'curalink_sessionId'
function stored() { try { return localStorage.getItem(STORAGE_KEY) || '' } catch { return '' } }
function store(id) { try { localStorage.setItem(STORAGE_KEY, id) } catch { } }

export default function useChat() {
    const [messages, setMessages] = useState([])
    const [isLoading, setIsLoading] = useState(false)
    const [sessionId, setSessionId] = useState(() => {
        const s = stored(); if (s) return s
        const id = crypto.randomUUID(); store(id); return id
    })
    const [context, setContext] = useState({ disease: '', intent: '', location: '' })

    // ★ Use ref so callbacks always see latest sessionId
    const sidRef = useRef(sessionId)
    const updateSessionId = (id) => { setSessionId(id); store(id); sidRef.current = id }

    const sendMessage = useCallback(async (message, disease, intent, location) => {
        if (!message.trim()) return
        const sid = sidRef.current

        setMessages(prev => [...prev, {
            role: 'user', content: message, timestamp: new Date().toISOString(),
        }])
        setIsLoading(true)

        const { data, error } = await api.sendMessage({
            message, sessionId: sid,
            disease: disease || '', intent: intent || '', location: location || '',
        })

        if (error || !data?.success) {
            setMessages(prev => [...prev, {
                role: 'error', content: error || 'Something went wrong.', timestamp: new Date().toISOString(),
            }])
            setIsLoading(false)
            return
        }

        if (data.sessionId && data.sessionId !== sid) updateSessionId(data.sessionId)

        setMessages(prev => [...prev, {
            role: 'assistant',
            content: data.response?.text || '',
            publications: data.response?.publications || [],
            clinicalTrials: data.response?.clinicalTrials || [],
            sources: data.response?.sources || [],
            timestamp: new Date().toISOString(),
            isNew: true, // ★ triggers typewriter
        }])

        const rd = disease || data.response?.context?.disease || ''
        const ri = intent || data.response?.context?.intent || ''
        if (rd || ri) setContext({ disease: rd, intent: ri, location: location || '' })

        setIsLoading(false)
    }, [])

    // ★ loadHistory: completely replaces messages with the session's history
    const loadHistory = useCallback(async (sid) => {
        if (!sid) return false
        updateSessionId(sid)

        const { data } = await api.getHistory(sid)
        if (data?.success && data.messages?.length > 0) {
            setMessages(data.messages.map(m => ({
                role: m.role, content: m.content,
                publications: m.publications || [],
                clinicalTrials: m.clinicalTrials || [],
                sources: m.sources || [],
                timestamp: m.timestamp || new Date().toISOString(),
                isNew: false, // ★ skip typewriter for history
            })))
            if (data.context) setContext(data.context)
            return true
        } else {
            // No history found (404 or empty) — clear messages
            setMessages([])
            return false
        }
    }, [])

    const clearHistory = useCallback(async () => {
        await api.clearHistory(sidRef.current).catch(() => { })
        setMessages([])
        setContext({ disease: '', intent: '', location: '' })
        const newId = crypto.randomUUID()
        updateSessionId(newId)
    }, [])

    // ★ Fully resets for a new session
    const startNewSession = useCallback(() => {
        const newId = crypto.randomUUID()
        setMessages([])
        setContext({ disease: '', intent: '', location: '' })
        setIsLoading(false)
        updateSessionId(newId)
        return newId
    }, [])

    return {
        messages, isLoading, sessionId, context,
        sendMessage, clearHistory, loadHistory, startNewSession,
    }
}
