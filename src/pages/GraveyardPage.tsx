import { CSSProperties, useEffect, useState } from 'react'
import { useSymptomBriefs } from '../hooks/useSymptomBriefs'
import { SymptomBriefCard } from '../components/SymptomBriefCard'
import type { SymptomBrief } from '../lib/types/estimator'
import { color, font, spacing } from '../lib/tokens'

const headingStyle: CSSProperties = {
  fontFamily: font.header,
  fontWeight: 700,
  fontSize: '28px',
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
const emptyStyle: CSSProperties = {
  fontFamily: font.mono,
  color: color.muted,
}

export function GraveyardPage() {
  const { getAllBriefs } = useSymptomBriefs()
  const [briefs, setBriefs] = useState<SymptomBrief[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getAllBriefs()
      .then((b) => {
        setBriefs(b)
        setLoading(false)
      })
      .catch(console.error)
  }, [getAllBriefs])

  return (
    <div style={{ maxWidth: '720px' }}>
      <h1 style={headingStyle}>The Graveyard</h1>
      <p style={subheadStyle}>
        Jobs that looked small and weren't. Each brief is a lesson from the
        field — assumptions that fooled people, risks that bit them, disasters
        hiding in plain sight.
      </p>
      {loading && <p style={emptyStyle}>Loading...</p>}
      {briefs.map((b: SymptomBrief) => (
        <SymptomBriefCard key={b.id} brief={b} />
      ))}
      {!loading && briefs.length === 0 && (
        <p style={emptyStyle}>No briefs seeded yet. Run the seed migration to populate the Graveyard.</p>
      )}
    </div>
  )
}
