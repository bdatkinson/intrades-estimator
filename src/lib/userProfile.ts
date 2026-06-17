import { supabase } from './supabase/client'
import type { UserProfile } from './types/estimator'

const LOCAL_ID_KEY = 'intrades_estimator_local_id'

export async function getOrCreateUserProfile(): Promise<UserProfile> {
  let localId = localStorage.getItem(LOCAL_ID_KEY)
  if (!localId) {
    localId = crypto.randomUUID()
    localStorage.setItem(LOCAL_ID_KEY, localId)
  }
  const { data: existing } = await supabase
    .from('user_profiles')
    .select('*')
    .eq('local_id', localId)
    .single()
  if (existing) return existing as UserProfile
  const { data: created, error } = await supabase
    .from('user_profiles')
    .insert({ local_id: localId })
    .select()
    .single()
  if (error) throw new Error(error.message)
  return created as UserProfile
}
