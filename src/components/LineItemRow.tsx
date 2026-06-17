import { CSSProperties } from 'react'
import type { LineItem } from '../lib/types/estimator'
import { calculateLineItemRange } from '../lib/estimateCalculations'
import { color, font, spacing } from '../lib/tokens'

interface LineItemRowProps {
  item: LineItem
}

const rowStyle: CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  padding: `${spacing.gap} 0`,
  borderBottom: `1px solid ${color.onyx}`,
}
const descStyle: CSSProperties = {
  fontFamily: font.mono,
  fontSize: '13px',
  color: color.concreteLight,
  flex: 1,
}
const rangeStyle: CSSProperties = {
  fontFamily: font.mono,
  fontSize: '11px',
  color: color.muted,
  textAlign: 'right',
  flexShrink: 0,
}
const hivisprice: CSSProperties = { color: '#00E676' }

export function LineItemRow({ item }: LineItemRowProps) {
  const r = calculateLineItemRange(item)
  return (
    <div style={rowStyle}>
      <span style={descStyle}>{item.description}</span>
      <span style={rangeStyle}>
        ${r.total_low.toFixed(0)} /{' '}
        <span style={hivisprice}>${r.total_likely.toFixed(0)}</span> /{' '}
        ${r.total_high.toFixed(0)}
      </span>
    </div>
  )
}
