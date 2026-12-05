import { eq, and, desc, isNotNull } from 'drizzle-orm'
import type { Database } from '../db/client'
import { clube, partida, seasonPromotion, seasonQualification } from '../db/schema'

export async function rotateClubs(db: Database, previousSeason: number): Promise<string[]> {
  const logs: string[] = []

  const rules = await db
    .select({ relegationSlots: seasonQualification.relegationSlots })
    .from(seasonQualification)
    .where(eq(seasonQualification.season, previousSeason))
    .limit(1)

  const relegationSlots = rules[0]?.relegationSlots ?? 4

  const homeTeam = db.select({ id: clube.id, name: clube.nomePopular }).from(clube).as('homeTeam')

  const awayTeam = db.select({ id: clube.id, name: clube.nomePopular }).from(clube).as('awayTeam')

  const matches = await db
    .select({
      homeId: partida.mandante,
      awayId: partida.visitante,
      homeGoals: partida.golsMandante,
      awayGoals: partida.golsVisitante
    })
    .from(partida)
    .where(and(eq(partida.season, previousSeason), isNotNull(partida.golsMandante)))

  if (matches.length === 0) {
    logs.push(`No finished matches for season ${previousSeason}. Cannot determine relegated teams.`)
    return logs
  }

  const points = new Map<string, number>()
  for (const m of matches) {
    if (!m.homeId || !m.awayId) continue
    if (!points.has(m.homeId)) points.set(m.homeId, 0)
    if (!points.has(m.awayId)) points.set(m.awayId, 0)

    const hg = Number(m.homeGoals ?? 0)
    const ag = Number(m.awayGoals ?? 0)

    if (hg > ag) {
      points.set(m.homeId, points.get(m.homeId)! + 3)
    } else if (ag > hg) {
      points.set(m.awayId, points.get(m.awayId)! + 3)
    } else {
      points.set(m.homeId, points.get(m.homeId)! + 1)
      points.set(m.awayId, points.get(m.awayId)! + 1)
    }
  }

  const sorted = [...points.entries()].sort((a, b) => b[1] - a[1])
  const relegatedIds = sorted.slice(-relegationSlots).map(([id]) => id)

  const promotions = await db
    .select({ teamId: seasonPromotion.team })
    .from(seasonPromotion)
    .where(eq(seasonPromotion.season, previousSeason))

  const promotedIds = promotions.map(p => p.teamId)

  if (promotedIds.length === 0) {
    logs.push(`No promoted teams found for season ${previousSeason}. Skipping rotation.`)
    return logs
  }

  const allTeams = await db.select({ id: clube.id, name: clube.nomePopular }).from(clube)

  const nameOf = (id: string) => allTeams.find(t => t.id === id)?.name ?? id

  for (const id of relegatedIds) {
    await db.update(clube).set({ archived: true }).where(eq(clube.id, id))
    logs.push(`Relegated: ${nameOf(id)} → archived`)
  }

  for (const id of promotedIds) {
    await db.update(clube).set({ archived: false }).where(eq(clube.id, id))
    logs.push(`Promoted: ${nameOf(id)} → active`)
  }

  const activeCount = await db.select({ id: clube.id }).from(clube).where(eq(clube.archived, false))

  logs.push(`Active teams after rotation: ${activeCount.length}`)

  if (activeCount.length !== 20) {
    logs.push(`WARNING: Expected 20 active teams, got ${activeCount.length}`)
  }

  return logs
}
