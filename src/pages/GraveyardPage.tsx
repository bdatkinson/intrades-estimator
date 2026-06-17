import { CSSProperties } from 'react'
import { color, font, spacing } from '../lib/tokens'

const headingStyle: CSSProperties = {
  fontFamily: '"Roboto Condensed", sans-serif',
  fontWeight: 700,
  fontSize: '28px',
  color: '#EBEBEB',
  textTransform: 'uppercase',
  marginBottom: spacing.section,
}

export function GraveyardPage() {
  return (
    <div>
      <h1 style={headingStyle}>The Graveyard</h1>
      <p style={{ fontFamily: font.mono, color: color.muted }}>
        Symptom briefs coming in P9.
      </p>
    </div>
  )
}
