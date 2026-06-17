import { CSSProperties, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { VoiceTextField } from '../components/VoiceTextField'
import { useAssumptions } from '../hooks/useAssumptions'
import { color, border, font, spacing } from '../lib/tokens'
import type { Assumption } from '../lib/types/estimator'

const headingStyle: CSSProperties = {
  fontFamily: font.header,
  fontWeight: 700,
  fontSize: '24px',
  color: color.hivis,
  textTransform: 'uppercase',
  marginBottom: spacing.gap,
}
const subheadStyle: CSSProperties = {
  fontFamily: font.mono,
  fontSize: '14px',
  color: color.muted,
  marginBottom: spacing.section,
  lineHeight: 1.6,
}
const assumCardStyle = (selected: boolean): CSSProperties => ({
  background: color.onyx,
  border: selected ? border.active : border.structural,
  padding: spacing.cell,
  marginBottom: spacing.gap,
  cursor: 'pointer',
})
const assumLabelStyle: CSSProperties = {
  fontFamily: font.mono,
  fontSize: '10px',
  color: color.caution,
  textTransform: 'uppercase',
  letterSpacing: '0.1em',
  marginBottom: '4px',
}
const assumTextStyle: CSSProperties = {
  fontFamily: font.mono,
  fontSize: '13px',
  color: color.concreteLight,
}
const confirmBtnStyle = (enabled: boolean): CSSProperties => ({
  fontFamily: font.mono,
  fontSize: '14px',
  fontWeight: 700,
  background: enabled ? color.hivis : color.muted,
  color: color.concreteDark,
  padding: `${spacing.gap} ${spacing.section}`,
  border: 'none',
  cursor: enabled ? 'pointer' : 'not-allowed',
  textTransform: 'uppercase',
  marginTop: spacing.gap,
})
const wordCountStyle = (count: number): CSSProperties => ({
  fontFamily: font.mono,
  fontSize: '11px',
  color: count >= 5 ? color.hivis : color.caution,
  marginTop: '4px',
})

export function ConfirmationPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { assumptions, confirmAssumption } = useAssumptions(id)
  const [selectedId, setSelectedId] = useState<string>('')
  const [note, setNote] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const unconfirmedAssumptions = assumptions.filter(
    (a) => a.status === 'DIAGNOSTIC' || a.status === 'REVISED'
  )
  const wordCount = note
    .trim()
    .split(/\s+/)
    .filter(Boolean).length
  const canConfirm = !!selectedId && wordCount >= 5

  const handleConfirm = () => {
    if (!canConfirm) return
    setSubmitting(true)
    confirmAssumption(selectedId, note.trim())
      .then(() => navigate(`/jobs/${id}`))
      .catch((e) => {
        console.error(e)
        setSubmitting(false)
      })
  }

  return (
    <div style={{ maxWidth: '640px' }}>
      <h1 style={headingStyle}>You Went and Looked.</h1>
      <p style={subheadStyle}>
        Select the assumption you went to confirm. Speak — or type — what you
        actually found. Minimum 5 words. This is your field note.
      </p>

      {unconfirmedAssumptions.length === 0 && (
        <p style={{ fontFamily: font.mono, color: color.muted }}>
          No unconfirmed assumptions.{' '}
          <Link to={`/jobs/${id}`} style={{ color: color.hivis }}>
            Back to job →
          </Link>
        </p>
      )}

      {unconfirmedAssumptions.map((a: Assumption) => (
        <div
          key={a.id}
          style={assumCardStyle(selectedId === a.id)}
          onClick={() => setSelectedId(a.id)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') setSelectedId(a.id)
          }}
        >
          <div style={assumLabelStyle}>
            {selectedId === a.id ? '✓ Selected' : 'Tap to select'}
          </div>
          <div style={assumTextStyle}>{a.description}</div>
        </div>
      ))}

      {selectedId && (
        <div style={{ marginTop: spacing.section }}>
          <VoiceTextField
            value={note}
            onChange={setNote}
            label="What did you see when you went to look?"
            placeholder="Describe what you found — speak from the job site..."
            autoOpenMic={true}
            minRows={4}
          />
          <div style={wordCountStyle(wordCount)}>
            {wordCount} / 5 words minimum{' '}
            {wordCount >= 5 ? '✓' : '— keep going'}
          </div>
        </div>
      )}

      <button
        style={confirmBtnStyle(canConfirm && !submitting)}
        onClick={handleConfirm}
        disabled={!canConfirm || submitting}
        type="button"
      >
        {submitting ? 'Confirming...' : 'Confirm Assumption →'}
      </button>
    </div>
  )
}
