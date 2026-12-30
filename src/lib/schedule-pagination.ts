import type { SupabaseClient } from '@supabase/supabase-js'

type ScheduleRow = Record<string, unknown> & { id: string; start_date: string }
const PAGE_SIZE = 500

export async function fetchScheduleRows(supabase: SupabaseClient): Promise<ScheduleRow[]> {
  const rows: ScheduleRow[] = []
  let afterId: string | undefined
  for (;;) {
    let query = supabase.from('schedules').select('*')
    if (afterId !== undefined) query = query.gt('id', afterId)
    const { data, error } = await query.order('id', { ascending: true }).limit(PAGE_SIZE).returns<ScheduleRow[]>()
    if (error) throw error
    if (!data?.length) break

    // The server may enforce a lower limit than PAGE_SIZE. Only an empty page ends the scan.
    rows.push(...data)
    afterId = data[data.length - 1].id
  }
  // Keep the existing date-first display order after paging by immutable primary key.
  return rows.sort((a, b) => a.start_date.localeCompare(b.start_date) || a.id.localeCompare(b.id))
}