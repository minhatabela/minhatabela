import { serverSupabaseServiceRole } from '#supabase/server'

export default defineEventHandler(async event => {
  const client = serverSupabaseServiceRole(event)
  const season = Number(getQuery(event).season ?? 2026)

  const { data } = await client
    .from('season_qualification')
    .select(
      'season, libertadores_group_slots, libertadores_preliminary_slots, sudamericana_slots, relegation_slots'
    )
    .eq('season', season)
    .maybeSingle()

  return data
})
