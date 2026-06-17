import { describe, it, expect } from 'vitest'
import { newJobSchema, confirmAssumptionSchema, lineItemSchema } from '../schemas/estimator'

describe('newJobSchema', () => {
  it('passes with valid input', () => {
    const result = newJobSchema.safeParse({
      customer_description: 'Back door sticks on the bottom frame',
      initial_hypothesis: 'Door swelled from humidity',
      go_look_plan: 'Check frame with level and look at hinges',
    })
    expect(result.success).toBe(true)
  })
  it('fails when description is too short', () => {
    const result = newJobSchema.safeParse({
      customer_description: 'short',
      initial_hypothesis: 'something',
      go_look_plan: 'look at it',
    })
    expect(result.success).toBe(false)
  })
})

describe('confirmAssumptionSchema', () => {
  it('passes with 5+ words', () => {
    const result = confirmAssumptionSchema.safeParse({
      confirmation_note: 'The hinge screws are stripped loose',
    })
    expect(result.success).toBe(true)
  })
  it('fails with fewer than 5 words', () => {
    const result = confirmAssumptionSchema.safeParse({
      confirmation_note: 'Looks broken',
    })
    expect(result.success).toBe(false)
  })
  it('fails with empty string', () => {
    const result = confirmAssumptionSchema.safeParse({ confirmation_note: '' })
    expect(result.success).toBe(false)
  })
})

describe('lineItemSchema', () => {
  it('passes with valid line item', () => {
    const result = lineItemSchema.safeParse({
      description: 'Replace door hinge set',
      quantity_low: 1, quantity_likely: 1, quantity_high: 1,
      unit: 'set',
      material_cost_low: 15, material_cost_likely: 20, material_cost_high: 30,
      labor_hours_low: 0.5, labor_hours_likely: 1, labor_hours_high: 1.5,
      labor_rate: 65,
    })
    expect(result.success).toBe(true)
  })
  it('fails with negative labor rate', () => {
    const result = lineItemSchema.safeParse({
      description: 'Some work', quantity_low: 1, quantity_likely: 1, quantity_high: 1,
      unit: 'hr', material_cost_low: 0, material_cost_likely: 0, material_cost_high: 0,
      labor_hours_low: 1, labor_hours_likely: 1, labor_hours_high: 1,
      labor_rate: -10,
    })
    expect(result.success).toBe(false)
  })
})
