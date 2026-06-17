import { CSSProperties, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAssumptions } from '../hooks/useAssumptions'
import { usePostmortem } from '../hooks/usePostmortem'
import { color, border, font, spacing } from '../lib/tokens'
import type { Assumption } from '../lib/types/estimator'

const headingStyle: CSSProperties = {
  fontFamily: font.header,
  fontWeight: 700,
  fontSize: '24px',
  color: color.concreteLight,
  textTransform: 'uppercase',
  marginBottom: spacing.gap,
}
const subheadStyle: CSSProperties = {
  fontFamily: font.mono,
  fontSize: '13px',
  color: color.muted,
  marginBottom: spacing.section,
  lineHeight: 1.6,
}
const assumCardStyle: CSSProperties = {
  background: color.onyx,
  border: border.structural,
  padding: spacing.cell,
  marginBottom: spacing.gap,
}
const questionLabelStyle: CSSProperties = {
  fontFamily: font.mono,
  fontSize: '11px',
  color: color.muted,
  textTransform: 'uppercase',
  letterSpacing: '0.1em',
  marginBottom: '4px',
  marginTop: spacing.gap,
}
const textInputStyle: CSSProperties = {
  width: '100%',
  background: color.concreteDark,
  border: border.structural,
  color: color.concreteLight,
  fontFamily: font.mono,
  fontSize: '13px',
  padding: spacing.gap,
  marginTop: '4px',
  outline: 'none',
  resize: 'vertical',
}
const radioRowStyle: CSSProperties = {
  display: 'flex',
  gap: spacing.gap,
  margin: `${spacing.gap} 0`,
}
const scoreDisplayStyle: CSSProperties = {
  fontFamily: font.header,
  fontWeight: 700,
  fontSize: '64px',
  color: color.hivis,
  textAlign: 'center',
  padding: spacing.section,
  border: `3px solid ${color.hivis}`,
  marginBottom: spacing.section,
}
const scoreNoteStyle: CSSProperties = {
  fontFamily: font.mono,
  fontSize: '13px',
  color: color.muted,
  lineHeight: 1.7,
}
const backLinkStyle: CSSProperties = {
  display: 'inline-block',
  marginTop: spacing.section,
  fontFamily: font.mono,
  fontSize: '13px',
  color: color.hivis,
  textDecoration: 'none',
}

function submitBtnStyle(enabled: boolean): CSSProperties {
  return {
    fontFamily: font.mono,
    fontSize: '14px',
    fontWeight: 700,
    background: enabled ? color.hivis : color.muted,
    color: color.concreteDark,
    padding: `${spacing.gap} ${spacing.section}`,
    border: 'none',
    cursor: enabled ? 'pointer' : 'not-allowed',
    textTransform: 'uppercase',
    marginTop: spacing.section,
  }
}

function radioOptionStyle(selected: boolean, isPositive: boolean): CSSProperties {
  const selectedColor = isPositive ? color.hivis : color.danger
  return {
    fontFamily: font.mono,
    fontSize: '12px',
    padding: '6px 16px',
    cursor: 'pointer',
    background: selected ? selectedColor : color.onyx,
    color: selected ? color.concreteDark : color.concreteLight,
    border: border.structural,
  }
}

type AssumptionOutcome = {
  proved_true: boolean | null
  notes: string
}

export function PostmortemPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { assumptions } = useAssumptions(id)
  const { createPostmortem, submitPostmortem } = usePostmortem(id)
  const [outcomes, setOutcomes] = useState<Record<string, AssumptionOutcome>>({})
  const [unknownUnknown, setUnknownUnknown] = useState('')
  const [score, setScore] = useState<number | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const allAnswered =
    assumptions.length > 0 &&
    assumptions.every(
      (a) =>
        outcomes[a.id]?.proved_true === true ||
        outcomes[a.id]?.proved_true === false
    )

  const computeForesightScore = (): number => {
    if (assumptions.length === 0) return 0
    const correct = assumptions.filter(
      (a) => outcomes[a.id]?.proved_true === true
    ).length
    return Math.round((correct / assumptions.length) * 100)
  }

  const handleSubmit = async () => {
    if (!allAnswered) return
    setSubmitting(true)
    const foresightScore = computeForesightScore()
    const pm = await createPostmortem()
    if (pm) {
      await submitPostmortem({
        assumption_outcomes: assumptions.map((a: Assumption) => ({
          assumption_id: a.id,
          proved_true: outcomes[a.id]?.proved_true ?? false,
          notes: outcomes[a.id]?.notes ?? '',
        })),
        risk_outcomes: [],
        unknown_unknown_notes: unknownUnknown,
        foresight_score: foresightScore,
      })
    }
    setScore(foresightScore)
    setSubmitting(false)
  }

  if (score !== null) {
    return (
      <div style={{ maxWidth: '640px' }}>
        <h1 style={headingStyle}>Foresight Score</h1>
        <div style={scoreDisplayStyle}>{score}%</div>
        <p style={scoreNoteStyle}>
          {score >= 80
            ? 'Strong foresight — your assumptions held up. The Graveyard grows with your accuracy.'
            : score >= 50
            ? 'Partial foresight — some assumptions held, others surprised you. That gap is your curriculum.'
            : 'Low foresight — significant surprises. Study what tripped you up before the next bid.'}
        </p>
        <a
          href="/"
          style={backLinkStyle}
          onClick={(e) => {
            e.preventDefault()
            navigate('/')
          }}
        >
          → Back to Jobs
        </a>
      </div>
    )
  }

  return (
    <div style={{ maxWidth: '640px' }}>
      <h1 style={headingStyle}>Post-Mortem</h1>
      <p style={subheadStyle}>
        For each assumption: did it prove true? This is not about the price —
        it's about whether you saw the job clearly.
      </p>

      {assumptions.map((a: Assumption) => (
        <div key={a.id} style={assumCardStyle}>
          <div
            style={{
              fontFamily: font.mono,
              fontSize: '13px',
              color: color.concreteLight,
              marginBottom: spacing.gap,
            }}
          >
            {a.description}
          </div>
          <div style={questionLabelStyle}>Did this assumption prove true?</div>
          <div style={radioRowStyle}>
            <button
              style={radioOptionStyle(
                outcomes[a.id]?.proved_true === true,
                true
              )}
              onClick={() =>
                setOutcomes((prev) => ({
                  ...prev,
                  [a.id]: { ...prev[a.id], proved_true: true, notes: prev[a.id]?.notes ?? '' },
                }))
              }
              type="button"
            >
              Yes — held up
            </button>
            <button
              style={radioOptionStyle(
                outcomes[a.id]?.proved_true === false,
                false
              )}
              onClick={() =>
                setOutcomes((prev) => ({
                  ...prev,
                  [a.id]: { ...prev[a.id], proved_true: false, notes: prev[a.id]?.notes ?? '' },
                }))
              }
              type="button"
            >
              No — proved false
            </button>
          </div>
          <div style={questionLabelStyle}>What actually happened?</div>
          <textarea
            style={textInputStyle}
            rows={2}
            value={outcomes[a.id]?.notes ?? ''}
            onChange={(e) =>
              setOutcomes((prev) => ({
                ...prev,
                [a.id]: {
                  ...prev[a.id],
                  notes: e.target.value,
                  proved_true: prev[a.id]?.proved_true ?? null,
                },
              }))
            }
            placeholder="Describe what you found vs. what you assumed..."
          />
        </div>
      ))}

      <div style={{ marginTop: spacing.section }}>
        <div style={questionLabelStyle}>What surprised you that wasn't in your assumptions?</div>
        <textarea
          style={textInputStyle}
          rows={3}
          value={unknownUnknown}
          onChange={(e) => setUnknownUnknown(e.target.value)}
          placeholder="Unknown-unknowns — the things you couldn't have anticipated..."
        />
      </div>

      <button
        style={submitBtnStyle(allAnswered && !submitting)}
        onClick={() => void handleSubmit()}
        disabled={!allAnswered || submitting}
        type="button"
      >
        {submitting ? 'Submitting...' : 'Submit Post-Mortem →'}
      </button>
    </div>
  )
}
