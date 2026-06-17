import { z } from 'zod'

export const assumptionStatusSchema = z.enum(['DIAGNOSTIC', 'CONFIRMED', 'REVISED', 'REPLACED'])
export const jobStatusSchema = z.enum(['OPEN', 'QUOTED', 'CLOSED', 'ABANDONED'])

export const newJobSchema = z.object({
  customer_description: z.string().min(10, 'Describe the job in at least 10 characters'),
  initial_hypothesis: z.string().min(5, 'Enter your initial diagnosis'),
  go_look_plan: z.string().min(5, 'How will you confirm before you quote?'),
})

export const confirmAssumptionSchema = z.object({
  confirmation_note: z
    .string()
    .min(1, 'Speak or type what you observed')
    .refine(
      (val) => val.trim().split(/\s+/).filter(Boolean).length >= 5,
      { message: 'Say at least 5 words about what you saw' }
    ),
})

export const lineItemSchema = z.object({
  description: z.string().min(3),
  quantity_low: z.number().positive(),
  quantity_likely: z.number().positive(),
  quantity_high: z.number().positive(),
  unit: z.string().min(1),
  material_cost_low: z.number().min(0),
  material_cost_likely: z.number().min(0),
  material_cost_high: z.number().min(0),
  labor_hours_low: z.number().min(0),
  labor_hours_likely: z.number().min(0),
  labor_hours_high: z.number().min(0),
  labor_rate: z.number().positive(),
})

export type NewJobInput = z.infer<typeof newJobSchema>
export type ConfirmAssumptionInput = z.infer<typeof confirmAssumptionSchema>
export type LineItemInput = z.infer<typeof lineItemSchema>
