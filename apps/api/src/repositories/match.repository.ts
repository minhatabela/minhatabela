import { eq, inArray } from 'drizzle-orm'
import { Match, Team, Venue } from '@minhatabela/domain'
import type { Database } from '../db/client'
import { partida, clube, sede } from '../db/schema'

export class MatchRepository {
  constructor(private db: Database) {}

  async findBySeason(season: number): Promise<Match[]> {
    const rows = await this.db
      .select({
        id: partida.id,
        season: partida.season,
        rodada: partida.rodada,
        data: partida.data,
        golsMandante: partida.golsMandante,
        golsVisitante: partida.golsVisitante,
        homeId: clube.id,
        homeName: clube.nomePopular,
        homeEmblem: clube.escudo,
        awayId: partida.visitante,
        sedeId: sede.id,
        sedeNome: sede.nomePopular
      })
      .from(partida)
      .innerJoin(clube, eq(partida.mandante, clube.id))
      .leftJoin(sede, eq(partida.sedeId, sede.id))
      .where(eq(partida.season, season))

    const awayTeamIds = [...new Set(rows.map(r => r.awayId).filter(Boolean))] as string[]
    const awayTeams = awayTeamIds.length
      ? await this.db
          .select({ id: clube.id, name: clube.nomePopular, emblem: clube.escudo })
          .from(clube)
          .where(
            inArray(clube.id, awayTeamIds)
          )
      : []

    const awayMap = new Map(awayTeams.map(t => [t.id, t]))

    return rows.map(row => {
      const away = awayMap.get(row.awayId!)
      return new Match(
        row.id,
        row.season,
        new Team(row.homeId, row.homeName ?? '', row.homeEmblem ?? ''),
        new Team(away?.id ?? '', away?.name ?? '', away?.emblem ?? ''),
        row.rodada ?? undefined,
        row.data ?? undefined,
        row.sedeId ? new Venue(row.sedeId, row.sedeNome ?? '') : undefined,
        row.golsMandante ?? undefined,
        row.golsVisitante ?? undefined
      )
    })
  }

  async findBySeasonAndRound(season: number, round: number): Promise<Match[]> {
    const all = await this.findBySeason(season)
    return all.filter(m => m.round === round)
  }
}
