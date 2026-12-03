import { eq, and, isNull } from 'drizzle-orm'
import type { Database } from '../db/client'
import { partida, clube } from '../db/schema'
import { fetchResultsForDateRange, type ScrapedResult } from './espn-client'

export interface PendingMatch {
  id: string
  homeName: string | null
  awayName: string | null
}

export interface MatchUpdate {
  matchId: string
  homeTeamName: string
  awayTeamName: string
  homeGoals: number | undefined
  awayGoals: number | undefined
}

export function matchResults(
  espnResults: ScrapedResult[],
  pendingMatches: PendingMatch[]
): { updates: MatchUpdate[]; skipped: string[] } {
  const updates: MatchUpdate[] = []
  const skipped: string[] = []

  const finishedResults = espnResults.filter(r => r.finished)

  for (const result of finishedResults) {
    const match = pendingMatches.find(
      m => m.homeName === result.homeTeamName && m.awayName === result.awayTeamName
    )

    if (!match) {
      skipped.push(`${result.homeTeamName} vs ${result.awayTeamName}`)
      continue
    }

    updates.push({
      matchId: match.id,
      homeTeamName: result.homeTeamName,
      awayTeamName: result.awayTeamName,
      homeGoals: result.homeGoals,
      awayGoals: result.awayGoals
    })
  }

  return { updates, skipped }
}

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

  const finishedCount = espnResults.filter(r => r.finished).length
  const skippedInProgress = espnResults.length - finishedCount

  logs.push(
    `ESPN: ${espnResults.length} events, ${finishedCount} finished, ${skippedInProgress} in-progress/scheduled (ignored)`
  )

  if (finishedCount === 0) {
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

  const { updates, skipped } = matchResults(espnResults, pendingMatches)

  for (const skip of skipped) {
    logs.push(`Skip: ${skip} (not found or already has result)`)
  }

  for (const update of updates) {
    await db
      .update(partida)
      .set({
        golsMandante: update.homeGoals,
        golsVisitante: update.awayGoals,
        updatedAt: new Date()
      })
      .where(and(eq(partida.id, update.matchId), isNull(partida.golsMandante)))

    logs.push(
      `Updated: ${update.homeTeamName} ${update.homeGoals}-${update.awayGoals} ${update.awayTeamName}`
    )
  }

  logs.push(`Done: ${updates.length} matches updated`)
  return logs
}
