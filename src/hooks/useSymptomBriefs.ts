import { useCallback } from 'react'
import { supabase } from '@/lib/supabase/client'
import type { SymptomBrief } from '@/lib/types/estimator'

export function useSymptomBriefs() {
  /**
   * Match symptom briefs against a free-text job description.
   * Extracts words > 3 chars and calls the match_symptom_briefs RPC.
   */
  const matchBriefs = useCallback(
    async (jobDescription: string): Promise<SymptomBrief[]> => {
      const words = jobDescription
        .toLowerCase()
        .split(/\s+/)
        .filter((w) => w.length > 3)
      if (words.length === 0) return []
      const { data, error } = await supabase.rpc('match_symptom_briefs', {
        search_words: words,
      })
      if (error) {
        console.warn('Symptom brief matching failed:', error.message)
        return []
      }
      return (data as SymptomBrief[]) ?? []
    },
    []
  )

  const getAllBriefs = useCallback(async (): Promise<SymptomBrief[]> => {
    const { data, error } = await supabase
      .from('symptom_briefs')
      .select('*')
      .order('symptom_name')
    if (error) {
      console.warn('Failed to fetch symptom briefs:', error.message)
      return []
    }
    return (data as SymptomBrief[]) ?? []
  }, [])

  return { matchBriefs, getAllBriefs }
}
