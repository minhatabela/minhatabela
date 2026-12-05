import { eq } from 'drizzle-orm'
import type { Database } from '../db/client'
import { clube, partida } from '../db/schema'

interface GeneratedMatch {
  season: number
  homeTeamId: string
  awayTeamId: string
  round: number
}

function generateRoundRobin(teamIds: string[]): GeneratedMatch[] {
  const n = teamIds.length
  if (n % 2 !== 0) throw new Error('Need even number of teams')

  const matches: GeneratedMatch[] = []
  const teams = [...teamIds]
  const fixed = teams.shift()!
  const rotating = [...teams]
  const rounds = (n - 1) * 2

  for (let round = 1; round <= rounds; round++) {
    const isReturn = round > n - 1
    const baseRound = isReturn ? round - (n - 1) : round

    const lineup = [fixed, ...rotating]
    const half = n / 2

    for (let i = 0; i < half; i++) {
      let home = lineup[i]!
      let away = lineup[n - 1 - i]!

      if (isReturn) {
        ;[home, away] = [away, home]
      }

      if (i === 0 && baseRound % 2 === 0) {
        ;[home, away] = [away, home]
      }

      matches.push({ season: 0, homeTeamId: home, awayTeamId: away, round })
    }

    rotating.push(rotating.shift()!)
  }

  return matches
}

export async function seedSeason(db: Database, season: number): Promise<string[]> {
  const logs: string[] = []

  const existing = await db
    .select({ id: partida.id })
    .from(partida)
    .where(eq(partida.season, season))
    .limit(1)

  if (existing.length > 0) {
    logs.push(`Season ${season} already has matches. Aborting.`)
    return logs
  }

  const teams = await db.select({ id: clube.id }).from(clube).where(eq(clube.archived, false))

  if (teams.length !== 20) {
    logs.push(`Expected 20 active teams, found ${teams.length}. Aborting.`)
    return logs
  }

  logs.push(`Generating round-robin for ${teams.length} teams, season ${season}`)

  const teamIds = teams.map(t => t.id)
  const matches = generateRoundRobin(teamIds)

  const rows = matches.map(m => ({
    season,
    mandante: m.homeTeamId,
    visitante: m.awayTeamId,
    rodada: m.round
  }))

  const batchSize = 50
  for (let i = 0; i < rows.length; i += batchSize) {
    const batch = rows.slice(i, i + batchSize)
    await db.insert(partida).values(batch)
    logs.push(`Inserted batch ${Math.floor(i / batchSize) + 1}: ${batch.length} matches`)
  }

  logs.push(`Done: ${rows.length} matches created for season ${season}`)
  return logs
}
