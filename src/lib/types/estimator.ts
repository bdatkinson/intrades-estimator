export type AssumptionStatus = 'DIAGNOSTIC' | 'CONFIRMED' | 'REVISED' | 'REPLACED'
export type JobEstimateStatus = 'OPEN' | 'QUOTED' | 'CLOSED' | 'ABANDONED'

export interface UserProfile {
  id: string
  local_id: string
  email?: string
  created_at: string
}

export interface SymptomBrief {
  id: string
  slug: string
  symptom_name: string
  customer_phrasings: string[]
  trade_area: string
  naive_first_assumption: string
  assumptions_that_proved_false: Array<{ belief: string; why_it_failed: string }>
  risks_that_materialized: Array<{ risk: string; how_often: string; cost_or_time_blowout: string }>
  the_iceberg: string
  confirm_before_you_quote: string[]
  scope_commonly_omitted: string[]
  diagnostic_questions: string[]
  created_at: string
}

export interface JobEstimate {
  id: string
  user_id: string
  customer_description: string
  status: JobEstimateStatus
  target_margin_percent: number
  selling_price_low?: number
  selling_price_likely?: number
  selling_price_high?: number
  matched_brief_id?: string
  created_at: string
  updated_at: string
}

export interface Assumption {
  id: string
  job_id: string
  description: string
  status: AssumptionStatus
  is_initial_diagnostic: boolean
  confirmation_note?: string
  confirmation_word_count?: number
  sort_order: number
  created_at: string
  updated_at: string
}

export interface LineItem {
  id: string
  assumption_id: string
  description: string
  quantity_low: number
  quantity_likely: number
  quantity_high: number
  unit: string
  material_cost_low: number
  material_cost_likely: number
  material_cost_high: number
  labor_hours_low: number
  labor_hours_likely: number
  labor_hours_high: number
  labor_rate: number
  sort_order: number
  created_at: string
}

export interface Risk {
  id: string
  job_id: string
  assumption_id?: string
  description: string
  consequence: string
  estimated_cost_impact?: number
  did_materialize?: boolean
  sort_order: number
  created_at: string
}

export interface JobPostmortem {
  id: string
  job_id: string
  user_id?: string
  assumption_outcomes: Array<{ assumption_id: string; proved_true: boolean; notes: string }>
  risk_outcomes: Array<{ risk_id: string; did_materialize: boolean; impact_notes: string }>
  unknown_unknown_notes?: string
  foresight_score?: number
  completed_at?: string
  created_at: string
}

export interface LineItemRange {
  line_item_id: string
  total_low: number
  total_likely: number
  total_high: number
}

export interface ConfidenceInterval {
  low: number
  likely: number
  high: number
}

export interface EstimateGate {
  can_price: boolean
  confirmed_count: number
  total_count: number
}
