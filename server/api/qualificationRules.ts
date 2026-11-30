import { serverSupabaseServiceRole } from '#supabase/server'

export default defineEventHandler(async event => {
  const client = serverSupabaseServiceRole(event)
  const season = Number(getQuery(event).season ?? 2026)

  const [{ data: rules }, { data: qualifiers }] = await Promise.all([
    client
      .from('season_qualification')
      .select(
        'season, libertadores_group_slots, libertadores_preliminary_slots, cup_group_slots, cup_preliminary_slots, sudamericana_slots, relegation_slots'
      )
      .eq('season', season)
      .maybeSingle(),
    client.from('season_qualifier').select('team, kind').eq('season', season)
  ])

  return { rules, qualifiers: qualifiers ?? [] }
})
