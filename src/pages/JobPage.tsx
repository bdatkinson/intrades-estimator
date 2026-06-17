import { CSSProperties } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useJobEstimate } from '../hooks/useJobEstimate'
import { useAssumptions } from '../hooks/useAssumptions'
import { AssumptionLedger } from '../components/AssumptionLedger'
import { color, border, font, spacing } from '../lib/tokens'

const headingStyle: CSSProperties = {
  fontFamily: font.header,
  fontWeight: 700,
  fontSize: '22px',
  color: color.concreteLight,
  marginBottom: spacing.gap,
  textTransform: 'uppercase',
}
const descriptionStyle: CSSProperties = {
  fontFamily: font.mono,
  fontSize: '14px',
  color: color.muted,
  marginBottom: spacing.section,
  lineHeight: 1.6,
}
const actionRowStyle: CSSProperties = {
  display: 'flex',
  gap: spacing.gap,
  marginTop: spacing.section,
  flexWrap: 'wrap',
}
const gateNoteStyle: CSSProperties = {
  fontFamily: font.mono,
  fontSize: '11px',
  color: color.caution,
  marginTop: spacing.gap,
  padding: spacing.gap,
  border: border.caution,
  background: '#1a0a00',
  lineHeight: 1.5,
}

function actionBtnStyle(variant: 'primary' | 'secondary' | 'disabled'): CSSProperties {
  const bg = variant === 'primary' ? color.hivis : variant === 'secondary' ? color.caution : color.muted
  return {
    fontFamily: font.mono,
    fontSize: '12px',
    fontWeight: 700,
    padding: `${spacing.gap} ${spacing.cell}`,
    border: border.structural,
    cursor: variant === 'disabled' ? 'not-allowed' : 'pointer',
    background: bg,
    color: color.concreteDark,
    textDecoration: 'none',
    display: 'inline-block',
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
  }
}

export function JobPage() {
  const { id } = useParams<{ id: string }>()
  const { job, loading } = useJobEstimate(id)
  const { hasConfirmed } = useAssumptions(id)

  if (loading) {
    return <p style={{ fontFamily: font.mono, color: color.muted }}>Loading...</p>
  }
  if (!job) {
    return <p style={{ fontFamily: font.mono, color: color.danger }}>Job not found.</p>
  }

  return (
    <div style={{ maxWidth: '720px' }}>
      <h1 style={headingStyle}>Active Job</h1>
      <div style={descriptionStyle}>{job.customer_description}</div>
      <AssumptionLedger jobId={id!} />
      <div style={actionRowStyle}>
        {hasConfirmed ? (
          <Link to={`/jobs/${id}/estimate`} style={actionBtnStyle('primary')}>
            View Estimate →
          </Link>
        ) : (
          <span style={actionBtnStyle('disabled')}>
            View Estimate (confirm an assumption first)
          </span>
        )}
        <Link to={`/jobs/${id}/confirm`} style={actionBtnStyle('secondary')}>
          Return with Findings →
        </Link>
      </div>
      {!hasConfirmed && (
        <div style={gateNoteStyle}>
          NO PRICE WITHOUT A CONFIRMED ASSUMPTION — go look at the job first,
          then return here to confirm what you found.
        </div>
      )}
    </div>
  )
}
