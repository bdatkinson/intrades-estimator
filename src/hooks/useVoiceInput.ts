import { useState, useRef, useCallback, useEffect } from 'react'

export type VoiceInputState = 'unavailable' | 'idle' | 'listening' | 'processing' | 'error'

export interface UseVoiceInputReturn {
  state: VoiceInputState
  transcript: string
  interimTranscript: string
  startListening: () => void
  stopListening: () => void
  reset: () => void
  isSupported: boolean
}

const SILENCE_TIMEOUT_MS = 8000

// Minimal types for the Web Speech API (not always in TS DOM lib)
interface SpeechRecognitionInstance {
  continuous: boolean
  interimResults: boolean
  lang: string
  start(): void
  stop(): void
  onstart: ((e: Event) => void) | null
  onresult: ((e: SpeechRecognitionResultEvent) => void) | null
  onend: ((e: Event) => void) | null
  onerror: ((e: SpeechRecognitionErrorEventData) => void) | null
}

interface SpeechRecognitionResultEvent {
  resultIndex: number
  results: { length: number; [i: number]: { isFinal: boolean; [j: number]: { transcript: string } } }
}

interface SpeechRecognitionErrorEventData {
  error: string
}

export function useVoiceInput(onFinalTranscript?: (t: string) => void): UseVoiceInputReturn {
  const [state, setState] = useState<VoiceInputState>(() =>
    typeof window !== 'undefined' &&
    ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window)
      ? 'idle'
      : 'unavailable'
  )
  const [transcript, setTranscript] = useState('')
  const [interimTranscript, setInterimTranscript] = useState('')
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null)
  const silenceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const onFinalRef = useRef(onFinalTranscript)

  useEffect(() => {
    onFinalRef.current = onFinalTranscript
  }, [onFinalTranscript])

  const clearSilenceTimer = useCallback(() => {
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current)
      silenceTimerRef.current = null
    }
  }, [])

  const stopListening = useCallback(() => {
    clearSilenceTimer()
    if (recognitionRef.current) {
      recognitionRef.current.stop()
    }
    setState(prev => (prev === 'listening' ? 'processing' : prev))
  }, [clearSilenceTimer])

  const startListening = useCallback(() => {
    if (state === 'unavailable') return
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    if (!SpeechRec) return

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const recognition: SpeechRecognitionInstance = new (SpeechRec as any)()
    recognition.continuous = true
    recognition.interimResults = true
    recognition.lang = 'en-US'
    recognitionRef.current = recognition

    recognition.onstart = () => {
      setState('listening')
      setInterimTranscript('')
      silenceTimerRef.current = setTimeout(() => stopListening(), SILENCE_TIMEOUT_MS)
    }

    recognition.onresult = (event: SpeechRecognitionResultEvent) => {
      clearSilenceTimer()
      silenceTimerRef.current = setTimeout(() => stopListening(), SILENCE_TIMEOUT_MS)
      let interim = ''
      let final = ''
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const r = event.results[i]
        if (r.isFinal) final += r[0].transcript
        else interim += r[0].transcript
      }
      if (final) setTranscript(prev => (prev + ' ' + final).trim())
      setInterimTranscript(interim)
    }

    recognition.onend = () => {
      clearSilenceTimer()
      setInterimTranscript('')
      setState(prev => {
        if (prev === 'listening' || prev === 'processing') return 'idle'
        return prev
      })
      setTranscript(prev => {
        if (prev && onFinalRef.current) onFinalRef.current(prev)
        return prev
      })
    }

    recognition.onerror = (event: SpeechRecognitionErrorEventData) => {
      clearSilenceTimer()
      setState('error')
      console.warn('SpeechRecognition error:', event.error)
    }

    recognition.start()
  }, [state, stopListening, clearSilenceTimer])

  const reset = useCallback(() => {
    clearSilenceTimer()
    recognitionRef.current?.stop()
    setTranscript('')
    setInterimTranscript('')
    setState(s => (s === 'unavailable' ? 'unavailable' : 'idle'))
  }, [clearSilenceTimer])

  useEffect(
    () => () => {
      clearSilenceTimer()
      recognitionRef.current?.stop()
    },
    [clearSilenceTimer]
  )

  return {
    state,
    transcript,
    interimTranscript,
    isSupported: state !== 'unavailable',
    startListening,
    stopListening,
    reset,
  }
}
