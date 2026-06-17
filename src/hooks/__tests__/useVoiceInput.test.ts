import { renderHook, act } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { useVoiceInput } from '../useVoiceInput'

// Mock SpeechRecognition
const mockRecognition = {
  start: vi.fn(),
  stop: vi.fn(),
  onstart: null as null | ((e: Event) => void),
  onresult: null as null | ((e: SpeechRecognitionEvent) => void),
  onend: null as null | ((e: Event) => void),
  onerror: null as null | ((e: SpeechRecognitionErrorEvent) => void),
  continuous: false,
  interimResults: false,
  lang: '',
}

function MockSpeechRecognition() {
  return mockRecognition
}

beforeEach(() => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  ;(window as any).SpeechRecognition = MockSpeechRecognition
  vi.clearAllMocks()
})

describe('useVoiceInput', () => {
  it('starts in idle state when SpeechRecognition is available', () => {
    const { result } = renderHook(() => useVoiceInput())
    expect(result.current.state).toBe('idle')
    expect(result.current.isSupported).toBe(true)
  })

  it('starts in unavailable state when SpeechRecognition is missing', () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    delete (window as any).SpeechRecognition
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    delete (window as any).webkitSpeechRecognition
    const { result } = renderHook(() => useVoiceInput())
    expect(result.current.state).toBe('unavailable')
    expect(result.current.isSupported).toBe(false)
    // Restore for subsequent tests
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    ;(window as any).SpeechRecognition = MockSpeechRecognition
  })

  it('transitions to listening when startListening is called and onstart fires', () => {
    const { result } = renderHook(() => useVoiceInput())
    act(() => { result.current.startListening() })
    act(() => {
      if (mockRecognition.onstart) mockRecognition.onstart(new Event('start'))
    })
    expect(result.current.state).toBe('listening')
  })

  it('reset clears transcript and returns to idle', () => {
    const { result } = renderHook(() => useVoiceInput())
    act(() => { result.current.startListening() })
    act(() => {
      if (mockRecognition.onstart) mockRecognition.onstart(new Event('start'))
    })
    act(() => { result.current.reset() })
    expect(result.current.transcript).toBe('')
    expect(result.current.state).toBe('idle')
  })

  it('does not start listening when unavailable', () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    delete (window as any).SpeechRecognition
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    delete (window as any).webkitSpeechRecognition
    const { result } = renderHook(() => useVoiceInput())
    act(() => { result.current.startListening() })
    expect(mockRecognition.start).not.toHaveBeenCalled()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    ;(window as any).SpeechRecognition = MockSpeechRecognition
  })
})
