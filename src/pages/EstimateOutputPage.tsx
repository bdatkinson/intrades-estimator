import { CSSProperties } from 'react'
import { useParams, Link } from 'react-router-dom'
import { color, font, spacing } from '../lib/tokens'

const headingStyle: CSSProperties = {
  fontFamily: '"Roboto Condensed", sans-serif',
  fontWeight: 700,
  fontSize: '28px',
  color: '#EBEBEB',
  textTransform: 'uppercase',
  marginBottom: spacing.section,
}

export function EstimateOutputPage() {
  const { id } = useParams<{ id: string }>()
  return (
    <div>
      <h1 style={headingStyle}>Estimate</h1>
      <p style={{ fontFamily: font.mono, color: color.muted }}>
        Estimate output coming in P9.{' '}
        <Link to={`/jobs/${id}/postmortem`} style={{ color: color.hivis }}>
          Post-mortem →
        </Link>
      </p>
    </div>
  )
}
