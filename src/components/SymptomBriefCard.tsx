import { CSSProperties, useState } from 'react'
import type { SymptomBrief } from '../lib/types/estimator'
import { color, border, font, spacing } from '../lib/tokens'

interface SymptomBriefCardProps {
  brief: SymptomBrief
}

const cardStyle: CSSProperties = {
  background: color.onyx,
  border: `3px solid ${color.caution}`,
  padding: spacing.cell,
  marginBottom: spacing.gap,
}
const warningLabelStyle: CSSProperties = {
  fontFamily: font.mono,
  fontSize: '10px',
  color: color.caution,
  textTransform: 'uppercase',
  letterSpacing: '0.12em',
  marginBottom: '4px',
}
const titleStyle: CSSProperties = {
  fontFamily: font.header,
  fontWeight: 700,
  fontSize: '16px',
  color: color.concreteLight,
  marginBottom: spacing.gap,
}
const bodyStyle: CSSProperties = {
  fontFamily: font.mono,
  fontSize: '12px',
  color: color.concreteLight,
  lineHeight: 1.6,
}
const icebergStyle: CSSProperties = {
  background: '#1a0a00',
  border: border.caution,
  padding: spacing.gap,
  marginTop: spacing.gap,
  fontFamily: font.mono,
  fontSize: '12px',
  color: color.caution,
  lineHeight: 1.6,
}
const expandedSectionStyle: CSSProperties = {
  marginTop: spacing.gap,
}
const sectionLabelStyle: CSSProperties = {
  fontFamily: font.mono,
  fontSize: '11px',
  color: color.muted,
  textTransform: 'uppercase',
  letterSpacing: '0.08em',
  marginBottom: '4px',
  marginTop: spacing.gap,
}
const listStyle: CSSProperties = {
  paddingLeft: '16px',
  marginTop: '4px',
}
const toggleBtnStyle: CSSProperties = {
  background: 'none',
  border: 'none',
  color: color.hivis,
  fontFamily: font.mono,
  fontSize: '11px',
  cursor: 'pointer',
  textDecoration: 'underline',
  padding: 0,
  marginTop: spacing.gap,
}

export function SymptomBriefCard({ brief }: SymptomBriefCardProps) {
  const [expanded, setExpanded] = useState(false)
  return (
    <div style={cardStyle}>
      <div style={warningLabelStyle}>⚠ Graveyard Match — {brief.trade_area}</div>
      <div style={titleStyle}>{brief.symptom_name}</div>
      <div style={bodyStyle}>
        <strong>Naive assumption:</strong> {brief.naive_first_assumption}
      </div>
      <div style={icebergStyle}>🧊 THE ICEBERG: {brief.the_iceberg}</div>
      {expanded && (
        <div style={expandedSectionStyle}>
          <div style={sectionLabelStyle}>Before you quote — GO LOOK:</div>
          <ul style={{ ...listStyle, ...bodyStyle }}>
            {brief.confirm_before_you_quote.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
          <div style={sectionLabelStyle}>Diagnostic questions:</div>
          <ul style={{ ...listStyle, ...bodyStyle }}>
            {brief.diagnostic_questions.map((q, i) => (
              <li key={i}>{q}</li>
            ))}
          </ul>
          <div style={sectionLabelStyle}>Scope commonly omitted:</div>
          <ul style={{ ...listStyle, ...bodyStyle }}>
            {brief.scope_commonly_omitted.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ul>
        </div>
      )}
      <button
        style={toggleBtnStyle}
        onClick={() => setExpanded((e) => !e)}
        type="button"
      >
        {expanded ? '▲ Show less' : '▼ See GO LOOK checklist + diagnostic questions'}
      </button>
    </div>
  )
}
