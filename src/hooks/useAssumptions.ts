import { useState, useEffect, useCallback } from 'react'
import { supabase } from '@/lib/supabase/client'
import type { Assumption, AssumptionStatus } from '@/lib/types/estimator'

export function useAssumptions(jobId: string | undefined) {
  const [assumptions, setAssumptions] = useState<Assumption[]>([])
  const [loading, setLoading] = useState(true)

  const fetchAssumptions = useCallback(async () => {
    if (!jobId) {
      setLoading(false)
      return
    }
    const { data } = await supabase
      .from('assumptions')
      .select('*')
      .eq('job_id', jobId)
      .order('sort_order')
    setAssumptions((data as Assumption[]) ?? [])
    setLoading(false)
  }, [jobId])

  const addAssumption = useCallback(
    async (description: string, isInitialDiagnostic = false): Promise<Assumption> => {
      if (!jobId) throw new Error('No job ID')
      const { data, error } = await supabase
        .from('assumptions')
        .insert({
          job_id: jobId,
          description,
          is_initial_diagnostic: isInitialDiagnostic,
        })
        .select()
        .single()
      if (error) throw new Error(error.message)
      const newAssumption = data as Assumption
      setAssumptions((prev) => [...prev, newAssumption])
      return newAssumption
    },
    [jobId]
  )

  const confirmAssumption = useCallback(
    async (assumptionId: string, confirmationNote: string): Promise<Assumption> => {
      const { data, error } = await supabase
        .from('assumptions')
        .update({
          status: 'CONFIRMED' as AssumptionStatus,
          confirmation_note: confirmationNote,
        })
        .eq('id', assumptionId)
        .select()
        .single()
      if (error) throw new Error(error.message)
      const confirmed = data as Assumption
      setAssumptions((prev) =>
        prev.map((a) => (a.id === assumptionId ? confirmed : a))
      )
      return confirmed
    },
    []
  )

  const updateAssumptionStatus = useCallback(
    async (assumptionId: string, status: AssumptionStatus): Promise<void> => {
      const { data, error } = await supabase
        .from('assumptions')
        .update({ status })
        .eq('id', assumptionId)
        .select()
        .single()
      if (error) throw new Error(error.message)
      setAssumptions((prev) =>
        prev.map((a) => (a.id === assumptionId ? (data as Assumption) : a))
      )
    },
    []
  )

  useEffect(() => {
    void fetchAssumptions()
  }, [fetchAssumptions])

  const confirmedCount = assumptions.filter((a) => a.status === 'CONFIRMED').length
  const hasConfirmed = confirmedCount > 0

  return {
    assumptions,
    loading,
    addAssumption,
    confirmAssumption,
    updateAssumptionStatus,
    confirmedCount,
    hasConfirmed,
    refetch: fetchAssumptions,
  }
}
