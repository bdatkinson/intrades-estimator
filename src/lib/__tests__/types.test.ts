import { describe, it, expect, expectTypeOf } from 'vitest'
import type { Assumption, AssumptionStatus, ConfidenceInterval } from '../types/estimator'

describe('estimator types', () => {
  it('AssumptionStatus covers all 4 states', () => {
    const s1: AssumptionStatus = 'DIAGNOSTIC'
    const s2: AssumptionStatus = 'CONFIRMED'
    const s3: AssumptionStatus = 'REVISED'
    const s4: AssumptionStatus = 'REPLACED'
    expect([s1, s2, s3, s4]).toHaveLength(4)
  })

  it('ConfidenceInterval has low, likely, high', () => {
    const ci: ConfidenceInterval = { low: 100, likely: 200, high: 300 }
    expect(ci.likely).toBeGreaterThan(ci.low)
    expect(ci.high).toBeGreaterThan(ci.likely)
  })

  it('Assumption status field is AssumptionStatus', () => {
    expectTypeOf<Assumption['status']>().toEqualTypeOf<AssumptionStatus>()
  })
})
