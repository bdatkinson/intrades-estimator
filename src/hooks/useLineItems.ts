import { useState, useEffect, useCallback } from 'react'
import { supabase } from '@/lib/supabase/client'
import type { LineItem } from '@/lib/types/estimator'

type NewLineItem = Omit<LineItem, 'id' | 'created_at' | 'sort_order'>

export function useLineItems(assumptionId: string | undefined) {
  const [lineItems, setLineItems] = useState<LineItem[]>([])
  const [loading, setLoading] = useState(true)

  const fetchLineItems = useCallback(async () => {
    if (!assumptionId) {
      setLoading(false)
      return
    }
    const { data } = await supabase
      .from('line_items')
      .select('*')
      .eq('assumption_id', assumptionId)
      .order('sort_order')
    setLineItems((data as LineItem[]) ?? [])
    setLoading(false)
  }, [assumptionId])

  const addLineItem = useCallback(async (item: NewLineItem): Promise<LineItem> => {
    const { data, error } = await supabase
      .from('line_items')
      .insert(item)
      .select()
      .single()
    // Note: DB trigger will reject if assumption status != CONFIRMED
    if (error) throw new Error(error.message)
    const newItem = data as LineItem
    setLineItems((prev) => [...prev, newItem])
    return newItem
  }, [])

  const updateLineItem = useCallback(
    async (id: string, updates: Partial<LineItem>): Promise<LineItem> => {
      const { data, error } = await supabase
        .from('line_items')
        .update(updates)
        .eq('id', id)
        .select()
        .single()
      if (error) throw new Error(error.message)
      const updated = data as LineItem
      setLineItems((prev) => prev.map((li) => (li.id === id ? updated : li)))
      return updated
    },
    []
  )

  const deleteLineItem = useCallback(async (id: string): Promise<void> => {
    const { error } = await supabase.from('line_items').delete().eq('id', id)
    if (error) throw new Error(error.message)
    setLineItems((prev) => prev.filter((li) => li.id !== id))
  }, [])

  useEffect(() => {
    void fetchLineItems()
  }, [fetchLineItems])

  return { lineItems, loading, addLineItem, updateLineItem, deleteLineItem, refetch: fetchLineItems }
}
