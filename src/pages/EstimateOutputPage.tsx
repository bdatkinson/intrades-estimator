import { CSSProperties, useEffect, useRef, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useJobEstimate } from '../hooks/useJobEstimate'
import { useAssumptions } from '../hooks/useAssumptions'
import { useLineItems } from '../hooks/useLineItems'
import {
  calculateLineItemRange,
  aggregateDirectCosts,
  calculateSellingPriceInterval,
} from '../lib/estimateCalculations'
import { color, border, font, spacing } from '../lib/tokens'
import type { Assumption } from '../lib/types/estimator'

const headingStyle: CSSProperties = {
  fontFamily: font.header,
  fontWeight: 700,
  fontSize: '28px',
  color: color.concreteLight,
  textTransform: 'uppercase',
  marginBottom: spacing.section,
}
const intervalGridStyle: CSSProperties = {
  display: 'grid',
  gridTemplateColumns: '1fr 1fr 1fr',
  gap: spacing.gap,
  marginBottom: spacing.section,
}
const priceLabelStyle: CSSProperties = {
  fontFamily: font.mono,
  fontSize: '10px',
  color: color.muted,
  textTransform: 'uppercase',
  letterSpacing: '0.12em',
  marginBottom: '8px',
}
const priceValueStyle: CSSProperties = {
  fontFamily: font.header,
  fontWeight: 700,
  fontSize: '32px',
  color: color.concreteLight,
}
const gateBoxStyle: CSSProperties = {
  background: '#1a0a00',
  border: border.caution,
  padding: spacing.section,
  fontFamily: font.mono,
  fontSize: '14px',
  color: color.caution,
  lineHeight: 1.6,
}
const warnBoxStyle: CSSProperties = {
  background: '#1a0a00',
  border: border.caution,
  padding: spacing.cell,
  marginBottom: spacing.section,
  fontFamily: font.mono,
  fontSize: '12px',
  color: color.caution,
  lineHeight: 1.5,
}
const closeBidBtnStyle: CSSProperties = {
  fontFamily: font.mono,
  fontSize: '14px',
  fontWeight: 700,
  background: color.caution,
  color: color.concreteDark,
  padding: `${spacing.gap} ${spacing.section}`,
  border: 'none',
  cursor: 'pointer',
  textTransform: 'uppercase',
  textDecoration: 'none',
  display: 'inline-block',
}
const metaStyle: CSSProperties = {
  fontFamily: font.mono,
  fontSize: '12px',
  color: color.muted,
  marginBottom: spacing.section,
}

function priceBoxStyle(variant: 'low' | 'likely' | 'high'): CSSProperties {
  return {
    background: color.onyx,
    border: variant === 'likely' ? `3px solid ${color.hivis}` : border.structural,
    padding: spacing.section,
    textAlign: 'center',
  }
}

type RangesCallback = (ranges: ReturnType<typeof calculateLineItemRange>[]) => void

// Sub-component to gather line items for a confirmed assumption.
// Uses a ref-based stable callback pattern to avoid stale closure issues
// without needing exhaustive-dep suppression.
function AssumptionLineItems({
  assumption,
  onRanges,
}: {
  assumption: Assumption
  onRanges: RangesCallback
}) {
  const { lineItems } = useLineItems(assumption.id)
  const onRangesRef = useRef<RangesCallback>(onRanges)
  useEffect(() => {
    onRangesRef.current = onRanges
  })
  useEffect(() => {
    const ranges = lineItems.map(calculateLineItemRange)
    onRangesRef.current(ranges)
  }, [lineItems])
  return null
}

export function EstimateOutputPage() {
  const { id } = useParams<{ id: string }>()
  const { job } = useJobEstimate(id)
  const { assumptions, hasConfirmed } = useAssumptions(id)
  const [allRanges, setAllRanges] = useState<ReturnType<typeof calculateLineItemRange>[][]>([])

  const confirmedAssumptions = assumptions.filter((a) => a.status === 'CONFIRMED')
  const unconfirmedCount = assumptions.filter(
    (a) => a.status === 'DIAGNOSTIC' || a.status === 'REVISED'
  ).length

  // Flatten all ranges from all confirmed assumptions
  const flatRanges = allRanges.flat()
  const directCosts = aggregateDirectCosts(flatRanges)
  const targetMargin = job?.target_margin_percent ?? 30
  const priceInterval =
    flatRanges.length > 0
      ? calculateSellingPriceInterval(directCosts, targetMargin, unconfirmedCount)
      : null

  if (!hasConfirmed || !job) {
    return (
      <div style={{ maxWidth: '640px' }}>
        <h1 style={headingStyle}>No Estimate Yet</h1>
        <div style={gateBoxStyle}>
          NO PRICE WITHOUT A CONFIRMED ASSUMPTION — go look at the job, return
          with findings, then come back here.
          <br />
          <br />
          <Link to={`/jobs/${id}/confirm`} style={{ color: color.caution }}>
            → Return with Findings
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div style={{ maxWidth: '720px' }}>
      {/* Invisible data collectors */}
      {confirmedAssumptions.map((a: Assumption, idx: number) => (
        <AssumptionLineItems
          key={a.id}
          assumption={a}
          onRanges={(ranges) => {
            setAllRanges((prev) => {
              const next = [...prev]
              next[idx] = ranges
              return next
            })
          }}
        />
      ))}

      <h1 style={headingStyle}>Estimate</h1>
      <p style={metaStyle}>
        {confirmedAssumptions.length} confirmed assumption(s) ·{' '}
        {unconfirmedCount} unconfirmed
        {unconfirmedCount > 0 ? ' (risk premium on HIGH)' : ''} · {targetMargin}% target margin
      </p>

      {priceInterval ? (
        <div style={intervalGridStyle}>
          <div style={priceBoxStyle('low')}>
            <div style={priceLabelStyle}>Low</div>
            <div style={priceValueStyle}>${priceInterval.low}</div>
          </div>
          <div style={priceBoxStyle('likely')}>
            <div style={priceLabelStyle}>Likely ✓</div>
            <div style={{ ...priceValueStyle, color: color.hivis }}>
              ${priceInterval.likely}
            </div>
          </div>
          <div style={priceBoxStyle('high')}>
            <div style={priceLabelStyle}>High</div>
            <div style={priceValueStyle}>${priceInterval.high}</div>
          </div>
        </div>
      ) : (
        <div style={gateBoxStyle}>
          Add line items to confirmed assumptions to see the estimate.
        </div>
      )}

      {unconfirmedCount > 0 && (
        <div style={warnBoxStyle}>
          ⚠ {unconfirmedCount} unconfirmed assumption(s) — HIGH band includes
          risk premium. Confirm more to tighten the range.
        </div>
      )}

      <Link to={`/jobs/${id}/postmortem`} style={closeBidBtnStyle}>
        Close Bid → Start Post-Mortem
      </Link>
    </div>
  )
}
