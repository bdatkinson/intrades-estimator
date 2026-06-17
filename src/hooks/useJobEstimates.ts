import { useState, useEffect, useCallback } from 'react'
import { supabase } from '@/lib/supabase/client'
import type { JobEstimate } from '@/lib/types/estimator'

export function useJobEstimates(userId: string | null) {
  const [jobs, setJobs] = useState<JobEstimate[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchJobs = useCallback(async () => {
    if (!userId) {
      setLoading(false)
      return
    }
    setLoading(true)
    setError(null)
    const { data, error: fetchError } = await supabase
      .from('job_estimates')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
    if (fetchError) {
      setError(fetchError.message)
    } else {
      setJobs((data as JobEstimate[]) ?? [])
    }
    setLoading(false)
  }, [userId])

  const createJob = useCallback(
    async (params: { customer_description: string; user_id: string }): Promise<JobEstimate> => {
      const { data, error: createError } = await supabase
        .from('job_estimates')
        .insert(params)
        .select()
        .single()
      if (createError) throw new Error(createError.message)
      const newJob = data as JobEstimate
      setJobs((prev) => [newJob, ...prev])
      return newJob
    },
    []
  )

  useEffect(() => {
    void fetchJobs()
  }, [fetchJobs])

  return { jobs, loading, error, createJob, refetch: fetchJobs }
}
