import { useState, useEffect, useCallback } from 'react'
import { supabase } from '@/lib/supabase/client'
import type { JobEstimate } from '@/lib/types/estimator'

export function useJobEstimate(jobId: string | undefined) {
  const [job, setJob] = useState<JobEstimate | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchJob = useCallback(async () => {
    if (!jobId) {
      setLoading(false)
      return
    }
    setLoading(true)
    setError(null)
    const { data, error: fetchError } = await supabase
      .from('job_estimates')
      .select('*')
      .eq('id', jobId)
      .single()
    if (fetchError) {
      setError(fetchError.message)
    } else {
      setJob(data as JobEstimate)
    }
    setLoading(false)
  }, [jobId])

  const updateJob = useCallback(
    async (updates: Partial<JobEstimate>): Promise<JobEstimate> => {
      if (!jobId) throw new Error('No job ID')
      const { data, error: updateError } = await supabase
        .from('job_estimates')
        .update(updates)
        .eq('id', jobId)
        .select()
        .single()
      if (updateError) throw new Error(updateError.message)
      const updated = data as JobEstimate
      setJob(updated)
      return updated
    },
    [jobId]
  )

  useEffect(() => {
    void fetchJob()
  }, [fetchJob])

  return { job, loading, error, updateJob, refetch: fetchJob }
}
