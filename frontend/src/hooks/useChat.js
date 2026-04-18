/**
 * CuraLink — useChat Hook
 * Fixed: startNewSession properly resets everything. sendMessage marks messages as isNew.
 */
import { useState, useCallback, useRef } from 'react'
import * as api from '../services/api.service'

const STORAGE_KEY = 'curalink_sessionId'

function stored() { try { return localStorage.getItem(STORAGE_KEY) || '' } catch { return '' } }
function store(id) { try { localStorage.setItem(STORAGE_KEY, id) } catch { } }

export default function useChat() {
    const [messages, setMessages] = useState([])
    const [isLoading, setIsLoading] = useState(false)
    const [sessionId, setSessionId] = useState(() => {
        const s = stored()
        if (s) return s
        const id = crypto.randomUUID()
        store(id)
        return id
    })
    const [context, setContext] = useState({ disease: '', intent: '', location: '' })
    const sessionRef = useRef(sessionId)
    sessionRef.current = sessionId

    const sendMessage = useCallback(async (message, disease, intent, location) => {
        if (!message.trim()) return
        const sid = sessionRef.current

        const resolvedDisease = disease || context.disease
        const resolvedIntent = intent || context.intent

        // Optimistic user message
        setMessages(prev => [...prev, {
            role: 'user', content: message, timestamp: new Date().toISOString(),
        }])
        setIsLoading(true)

        const { data, error } = await api.sendMessage({
            message, sessionId: sid, disease: resolvedDisease, intent: resolvedIntent, location: location || '',
        })

        if (error || !data?.success) {
            setMessages(prev => [...prev, {
                role: 'error', content: error || 'Something went wrong.', timestamp: new Date().toISOString(),
            }])
            setIsLoading(false)
            return
        }

        // Sync sessionId from server
        if (data.sessionId && data.sessionId !== sid) {
            setSessionId(data.sessionId)
            store(data.sessionId)
            sessionRef.current = data.sessionId
        }

        // ★ Mark as isNew so typewriter triggers
        setMessages(prev => [...prev, {
            role: 'assistant',
            content: data.response?.text || '',
            publications: data.response?.publications || [],
            clinicalTrials: data.response?.clinicalTrials || [],
            sources: data.response?.sources || [],
            queryExpanded: data.response?.queryExpanded || '',
            timestamp: new Date().toISOString(),
            isNew: true,
        }])

        if (resolvedDisease || resolvedIntent) {
            setContext({
                disease: resolvedDisease || context.disease,
                intent: resolvedIntent || context.intent,
                location: location || context.location,
            })
        }
        setIsLoading(false)
    }, [context])

    const loadHistory = useCallback(async (sid) => {
        const id = sid || sessionRef.current
        if (!id) return
        const { data } = await api.getHistory(id)
        if (data?.success && data.messages?.length > 0) {
            setSessionId(id)
            store(id)
            sessionRef.current = id
            // ★ History messages: isNew = false → skip typewriter
            setMessages(data.messages.map(m => ({
                role: m.role, content: m.content,
                publications: m.publications || [],
                clinicalTrials: m.clinicalTrials || [],
                sources: m.sources || [],
                timestamp: m.timestamp || new Date().toISOString(),
                isNew: false,
            })))
            if (data.context) setContext(data.context)
        }
    }, [])

    const clearHistory = useCallback(async () => {
        await api.clearHistory(sessionRef.current)
        setMessages([])
        setContext({ disease: '', intent: '', location: '' })
        const newId = crypto.randomUUID()
        setSessionId(newId); store(newId); sessionRef.current = newId
    }, [])

    // ★ Properly resets EVERYTHING for a fresh session
    const startNewSession = useCallback(() => {
        const newId = crypto.randomUUID()
        setMessages([])
        setContext({ disease: '', intent: '', location: '' })
        setSessionId(newId)
        store(newId)
        sessionRef.current = newId
        return newId
    }, [])

    return {
        messages, isLoading, sessionId, context,
        sendMessage, clearHistory, loadHistory, startNewSession,
    }
}
