import { CSSProperties, useRef, useEffect } from 'react'
import { useVoiceInput, VoiceInputState } from '../hooks/useVoiceInput'
import { color, border, font, spacing } from '../lib/tokens'

interface VoiceTextFieldProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  label?: string
  autoOpenMic?: boolean
  minRows?: number
}

const stateColor: Record<VoiceInputState, string> = {
  unavailable: color.muted,
  idle: color.concreteLight,
  listening: color.hivis,
  processing: color.caution,
  error: color.danger,
}

export function VoiceTextField({
  value,
  onChange,
  placeholder,
  label,
  autoOpenMic = false,
  minRows = 3,
}: VoiceTextFieldProps) {
  const didAutoOpen = useRef(false)

  const { state, interimTranscript, startListening, stopListening, isSupported } =
    useVoiceInput((finalTranscript) => {
      onChange(value ? value + ' ' + finalTranscript : finalTranscript)
    })

  useEffect(() => {
    if (autoOpenMic && isSupported && !didAutoOpen.current && state === 'idle') {
      didAutoOpen.current = true
      startListening()
    }
  }, [autoOpenMic, isSupported, state, startListening])

  const containerStyle: CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing.gap,
  }

  const labelStyle: CSSProperties = {
    fontFamily: font.header,
    fontWeight: 700,
    fontSize: '12px',
    letterSpacing: '0.1em',
    textTransform: 'uppercase',
    color: color.concreteLight,
  }

  const inputWrapStyle: CSSProperties = {
    position: 'relative',
    border: state === 'listening' ? border.active : border.structural,
    background: color.onyx,
  }

  const textareaStyle: CSSProperties = {
    width: '100%',
    minHeight: `${minRows * 24}px`,
    padding: spacing.cell,
    paddingRight: isSupported ? '52px' : spacing.cell,
    background: 'transparent',
    color: color.concreteLight,
    fontFamily: font.mono,
    fontSize: '14px',
    border: 'none',
    outline: 'none',
    resize: 'vertical',
  }

  const interimStyle: CSSProperties = {
    padding: `0 ${spacing.cell} ${spacing.cell}`,
    fontFamily: font.mono,
    fontSize: '12px',
    color: color.muted,
    fontStyle: 'italic',
  }

  const micBtnStyle: CSSProperties = {
    position: 'absolute',
    top: spacing.cell,
    right: spacing.cell,
    width: '32px',
    height: '32px',
    background: state === 'listening' ? color.hivis : color.onyx,
    border: border.structural,
    cursor: isSupported ? 'pointer' : 'not-allowed',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: stateColor[state],
    fontSize: '16px',
    flexShrink: 0,
  }

  return (
    <div style={containerStyle}>
      {label && <label style={labelStyle}>{label}</label>}
      <div style={inputWrapStyle}>
        <textarea
          style={textareaStyle}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={
            isSupported
              ? placeholder || 'Tap mic or type...'
              : placeholder || 'Type here...'
          }
        />
        {interimTranscript && (
          <div style={interimStyle}>{interimTranscript}...</div>
        )}
        {isSupported && (
          <button
            style={micBtnStyle}
            onClick={state === 'listening' ? stopListening : startListening}
            aria-label={
              state === 'listening' ? 'Stop recording' : 'Start voice input'
            }
            type="button"
          >
            {state === 'listening' ? '■' : '🎤'}
          </button>
        )}
      </div>
    </div>
  )
}
