import { describe, it, expect } from 'vitest'
import {
  calculateLineItemRange,
  aggregateDirectCosts,
  applyRiskPremium,
  calculateSellingPrice,
  calculateSellingPriceInterval,
  roundToNearest5,
} from '../estimateCalculations'
import type { LineItem } from '../types/estimator'

// A realistic base line item for a door hinge replacement
const baseItem: LineItem = {
  id: 'test-hinge-1',
  assumption_id: 'assumption-1',
  description: 'Replace door hinge set',
  unit: 'set',
  quantity_low: 1,
  quantity_likely: 1,
  quantity_high: 1,
  material_cost_low: 15,
  material_cost_likely: 20,
  material_cost_high: 30,
  labor_hours_low: 0.5,
  labor_hours_likely: 1,
  labor_hours_high: 1.5,
  labor_rate: 60,
  sort_order: 0,
  created_at: '2026-01-01T00:00:00Z',
}

describe('calculateLineItemRange', () => {
  it('computes low = qty_low * mat_low + hours_low * rate', () => {
    const r = calculateLineItemRange(baseItem)
    // low: 1*15 + 0.5*60 = 15 + 30 = 45
    expect(r.total_low).toBe(45)
  })

  it('computes likely = qty_likely * mat_likely + hours_likely * rate', () => {
    const r = calculateLineItemRange(baseItem)
    // likely: 1*20 + 1*60 = 20 + 60 = 80
    expect(r.total_likely).toBe(80)
  })

  it('computes high = qty_high * mat_high + hours_high * rate', () => {
    const r = calculateLineItemRange(baseItem)
    // high: 1*30 + 1.5*60 = 30 + 90 = 120
    expect(r.total_high).toBe(120)
  })

  it('returns the line_item_id', () => {
    const r = calculateLineItemRange(baseItem)
    expect(r.line_item_id).toBe('test-hinge-1')
  })

  it('handles zero material cost (labor-only line item)', () => {
    const laborOnly: LineItem = {
      ...baseItem,
      id: 'labor-only',
      material_cost_low: 0,
      material_cost_likely: 0,
      material_cost_high: 0,
    }
    const r = calculateLineItemRange(laborOnly)
    expect(r.total_low).toBe(0.5 * 60)
    expect(r.total_likely).toBe(1 * 60)
    expect(r.total_high).toBe(1.5 * 60)
  })

  it('handles zero labor (material-only line item)', () => {
    const matOnly: LineItem = {
      ...baseItem,
      id: 'mat-only',
      labor_hours_low: 0,
      labor_hours_likely: 0,
      labor_hours_high: 0,
    }
    const r = calculateLineItemRange(matOnly)
    expect(r.total_low).toBe(15)
    expect(r.total_likely).toBe(20)
    expect(r.total_high).toBe(30)
  })
})

describe('aggregateDirectCosts', () => {
  it('returns zeros for empty array', () => {
    expect(aggregateDirectCosts([])).toEqual({ low: 0, likely: 0, high: 0 })
  })

  it('sums two line item ranges correctly', () => {
    const r1 = { line_item_id: '1', total_low: 45, total_likely: 80, total_high: 120 }
    const r2 = { line_item_id: '2', total_low: 55, total_likely: 120, total_high: 180 }
    expect(aggregateDirectCosts([r1, r2])).toEqual({ low: 100, likely: 200, high: 300 })
  })

  it('handles a single item', () => {
    const r = { line_item_id: '1', total_low: 100, total_likely: 200, total_high: 300 }
    expect(aggregateDirectCosts([r])).toEqual({ low: 100, likely: 200, high: 300 })
  })
})

describe('applyRiskPremium', () => {
  const base: import('../types/estimator').ConfidenceInterval = { low: 100, likely: 200, high: 300 }

  it('does not affect low or likely bands', () => {
    const result = applyRiskPremium(base, 2)
    expect(result.low).toBe(100)
    expect(result.likely).toBe(200)
  })

  it('adds 5% per unconfirmed assumption to the high band', () => {
    const result = applyRiskPremium(base, 2) // 10% premium
    expect(result.high).toBeCloseTo(330, 0)
  })

  it('caps the premium at 30%', () => {
    const result = applyRiskPremium(base, 20) // would be 100% without cap
    expect(result.high).toBeCloseTo(390, 0) // 300 * 1.30
  })

  it('applies no premium when 0 unconfirmed assumptions', () => {
    const result = applyRiskPremium(base, 0)
    expect(result).toEqual(base)
  })

  it('applies 5% for exactly 1 unconfirmed', () => {
    const result = applyRiskPremium(base, 1)
    expect(result.high).toBeCloseTo(315, 0) // 300 * 1.05
  })
})

describe('calculateSellingPrice', () => {
  it('uses margin formula: price = cost / (1 - margin)', () => {
    // $1000 at 30% margin = 1000 / 0.70 = 1428.57
    expect(calculateSellingPrice(1000, 30)).toBeCloseTo(1428.57, 1)
  })

  it('50% margin doubles the price', () => {
    expect(calculateSellingPrice(1000, 50)).toBe(2000)
  })

  it('0% margin returns the direct cost unchanged', () => {
    expect(calculateSellingPrice(500, 0)).toBe(500)
  })

  it('throws when margin >= 100%', () => {
    expect(() => calculateSellingPrice(100, 100)).toThrow('less than 100%')
    expect(() => calculateSellingPrice(100, 150)).toThrow()
  })

  it('throws when margin is negative', () => {
    expect(() => calculateSellingPrice(100, -5)).toThrow('>= 0%')
  })

  it('throws when direct cost is negative', () => {
    expect(() => calculateSellingPrice(-100, 30)).toThrow()
  })
})

describe('roundToNearest5', () => {
  it('rounds 142.86 to 145', () => {
    expect(roundToNearest5(142.86)).toBe(145)
  })
  it('rounds 147 to 145', () => {
    expect(roundToNearest5(147)).toBe(145)
  })
  it('rounds 148 to 150', () => {
    expect(roundToNearest5(148)).toBe(150)
  })
  it('leaves exact multiples of 5 unchanged', () => {
    expect(roundToNearest5(200)).toBe(200)
  })
})

describe('calculateSellingPriceInterval', () => {
  it('applies risk premium and margin to produce a 3-band price', () => {
    const costs = { low: 100, likely: 200, high: 300 }
    const result = calculateSellingPriceInterval(costs, 30, 0)
    // No risk premium: 100/0.7 ≈ 142.86 → rounds to 145
    expect(result.low).toBe(145)
    // likely: 200/0.7 ≈ 285.71 → rounds to 286
    expect(result.likely).toBe(286)
    // high: 300/0.7 ≈ 428.57 → rounds to 430
    expect(result.high).toBe(430)
  })

  it('high band is wider with unconfirmed assumptions', () => {
    const costs = { low: 100, likely: 200, high: 300 }
    const base = calculateSellingPriceInterval(costs, 30, 0)
    const withRisk = calculateSellingPriceInterval(costs, 30, 2)
    expect(withRisk.high).toBeGreaterThan(base.high)
    expect(withRisk.low).toBe(base.low)
    expect(withRisk.likely).toBe(base.likely)
  })
})
