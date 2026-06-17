import { CSSProperties } from 'react'
import { color, font, spacing } from '../lib/tokens'

const headingStyle: CSSProperties = {
  fontFamily: '"Roboto Condensed", sans-serif',
  fontWeight: 700,
  fontSize: '24px',
  color: '#EBEBEB',
  textTransform: 'uppercase',
  marginBottom: spacing.section,
}

export function PostmortemPage() {
  return (
    <div>
      <h1 style={headingStyle}>Post-Mortem</h1>
      <p style={{ fontFamily: font.mono, color: color.muted }}>Coming in P9.</p>
    </div>
  )
}
