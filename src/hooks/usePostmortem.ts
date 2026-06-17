import { useState, useCallback } from 'react'
import { supabase } from '@/lib/supabase/client'
import type { JobPostmortem } from '@/lib/types/estimator'

type PostmortemUpdate = Partial<Omit<JobPostmortem, 'id' | 'job_id' | 'created_at'>> & {
  foresight_score: number
}

export function usePostmortem(jobId: string | undefined) {
  const [postmortem, setPostmortem] = useState<JobPostmortem | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const createPostmortem = useCallback(
    async (userId?: string): Promise<JobPostmortem | null> => {
      if (!jobId) return null
      setLoading(true)
      setError(null)
      const { data, error: createError } = await supabase
        .from('job_postmortems')
        .insert({ job_id: jobId, user_id: userId ?? null })
        .select()
        .single()
      setLoading(false)
      if (createError) {
        setError(createError.message)
        return null
      }
      const pm = data as JobPostmortem
      setPostmortem(pm)
      return pm
    },
    [jobId]
  )

  const submitPostmortem = useCallback(
    async (updates: PostmortemUpdate): Promise<JobPostmortem | null> => {
      if (!postmortem) return null
      setLoading(true)
      const { data, error: updateError } = await supabase
        .from('job_postmortems')
        .update({ ...updates, completed_at: new Date().toISOString() })
        .eq('id', postmortem.id)
        .select()
        .single()
      setLoading(false)
      if (updateError) {
        setError(updateError.message)
        return null
      }
      const updated = data as JobPostmortem
      setPostmortem(updated)
      return updated
    },
    [postmortem]
  )

  return { postmortem, loading, error, createPostmortem, submitPostmortem }
}
