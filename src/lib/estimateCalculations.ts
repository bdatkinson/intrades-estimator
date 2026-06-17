import type { LineItem, LineItemRange, ConfidenceInterval } from './types/estimator'

/**
 * Compute total cost range for a single line item.
 * Low scenario: qty_low * mat_low + hours_low * rate
 * Likely scenario: qty_likely * mat_likely + hours_likely * rate
 * High scenario: qty_high * mat_high + hours_high * rate
 */
export function calculateLineItemRange(item: LineItem): LineItemRange {
  const materialLow = item.quantity_low * item.material_cost_low
  const materialLikely = item.quantity_likely * item.material_cost_likely
  const materialHigh = item.quantity_high * item.material_cost_high
  const laborLow = item.labor_hours_low * item.labor_rate
  const laborLikely = item.labor_hours_likely * item.labor_rate
  const laborHigh = item.labor_hours_high * item.labor_rate
  return {
    line_item_id: item.id,
    total_low: materialLow + laborLow,
    total_likely: materialLikely + laborLikely,
    total_high: materialHigh + laborHigh,
  }
}

/**
 * Sum all line item ranges into job-level direct cost confidence interval.
 */
export function aggregateDirectCosts(ranges: LineItemRange[]): ConfidenceInterval {
  return ranges.reduce(
    (acc, r) => ({
      low: acc.low + r.total_low,
      likely: acc.likely + r.total_likely,
      high: acc.high + r.total_high,
    }),
    { low: 0, likely: 0, high: 0 }
  )
}

/**
 * Apply risk premium for unconfirmed assumptions.
 * Each unconfirmed assumption widens the HIGH band by 5%, capped at 30%.
 * LOW and LIKELY bands are not affected.
 */
export function applyRiskPremium(
  interval: ConfidenceInterval,
  unconfirmedCount: number
): ConfidenceInterval {
  const premiumPercent = Math.min(unconfirmedCount * 0.05, 0.3)
  return {
    low: interval.low,
    likely: interval.likely,
    high: interval.high * (1 + premiumPercent),
  }
}

/**
 * Margin-based selling price (NOT markup).
 * Formula: Selling Price = Direct Cost / (1 - Margin%/100)
 *
 * This is the correct formula for a target margin.
 * Markup formula (Cost * (1 + markup%)) gives a different, lower result.
 */
export function calculateSellingPrice(
  directCost: number,
  targetMarginPercent: number
): number {
  if (targetMarginPercent >= 100) throw new Error('Margin must be less than 100%')
  if (targetMarginPercent < 0) throw new Error('Margin must be >= 0%')
  if (directCost < 0) throw new Error('Direct cost must be >= 0')
  return directCost / (1 - targetMarginPercent / 100)
}

/**
 * Round to nearest $5 (for LOW and HIGH bands).
 */
export function roundToNearest5(n: number): number {
  return Math.round(n / 5) * 5
}

/**
 * Compute the full selling price confidence interval.
 * Applies risk premium first, then margin, then rounding.
 * LOW/HIGH → nearest $5. LIKELY → nearest $1.
 */
export function calculateSellingPriceInterval(
  directCosts: ConfidenceInterval,
  targetMarginPercent: number,
  unconfirmedCount: number
): ConfidenceInterval {
  const withRisk = applyRiskPremium(directCosts, unconfirmedCount)
  return {
    low: roundToNearest5(calculateSellingPrice(withRisk.low, targetMarginPercent)),
    likely: Math.round(calculateSellingPrice(withRisk.likely, targetMarginPercent)),
    high: roundToNearest5(calculateSellingPrice(withRisk.high, targetMarginPercent)),
  }
}
