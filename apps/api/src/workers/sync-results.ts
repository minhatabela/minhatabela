import { eq, and, isNull } from 'drizzle-orm'
import type { Database } from '../db/client'
import { partida, clube } from '../db/schema'
import { fetchResultsForDateRange, type ScrapedResult } from './espn-client'

export async function syncMatchResults(db: Database, season: number): Promise<string[]> {
  const logs: string[] = []

  const today = new Date()
  const lookback = new Date(today)
  lookback.setDate(today.getDate() - 3)

  logs.push(
    `Fetching ESPN results: ${lookback.toISOString().slice(0, 10)} to ${today.toISOString().slice(0, 10)}`
  )

  let espnResults: ScrapedResult[]
  try {
    espnResults = await fetchResultsForDateRange(lookback, today)
  } catch (error) {
    logs.push(`ESPN fetch failed: ${error}`)
    return logs
  }

  const finishedResults = espnResults.filter(r => r.finished)
  const skippedInProgress = espnResults.length - finishedResults.length

  logs.push(
    `ESPN: ${espnResults.length} events, ${finishedResults.length} finished, ${skippedInProgress} in-progress/scheduled (ignored)`
  )

  if (finishedResults.length === 0) {
    return logs
  }

  const homeTeamAlias = db
    .select({ id: clube.id, name: clube.nomePopular })
    .from(clube)
    .as('homeTeam')

  const awayTeamAlias = db
    .select({ id: clube.id, name: clube.nomePopular })
    .from(clube)
    .as('awayTeam')

  const pendingMatches = await db
    .select({
      id: partida.id,
      homeName: homeTeamAlias.name,
      awayName: awayTeamAlias.name
    })
    .from(partida)
    .innerJoin(homeTeamAlias, eq(partida.mandante, homeTeamAlias.id))
    .innerJoin(awayTeamAlias, eq(partida.visitante, awayTeamAlias.id))
    .where(and(eq(partida.season, season), isNull(partida.golsMandante)))

  logs.push(`DB: ${pendingMatches.length} matches without results`)

  let updated = 0

  for (const result of finishedResults) {
    const match = pendingMatches.find(
      m => m.homeName === result.homeTeamName && m.awayName === result.awayTeamName
    )

    if (!match) {
      logs.push(
        `Skip: ${result.homeTeamName} vs ${result.awayTeamName} (not found or already has result)`
      )
      continue
    }

    await db
      .update(partida)
      .set({
        golsMandante: result.homeGoals,
        golsVisitante: result.awayGoals,
        updatedAt: new Date()
      })
      .where(and(eq(partida.id, match.id), isNull(partida.golsMandante)))

    updated++
    logs.push(
      `Updated: ${result.homeTeamName} ${result.homeGoals}-${result.awayGoals} ${result.awayTeamName}`
    )
  }

  logs.push(`Done: ${updated} matches updated`)
  return logs
}
