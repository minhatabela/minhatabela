import { serverSupabaseServiceRole } from '#supabase/server'

export default defineEventHandler(async event => {
  const client = serverSupabaseServiceRole(event)
  const season = Number(getQuery(event).season ?? 2026)

  const { data } = await client
    .from('season_promotion')
    .select('division_position, route, team(id, nome_popular, escudo, archived)')
    .eq('season', season)
    .order('division_position')

  return data ?? []
})
