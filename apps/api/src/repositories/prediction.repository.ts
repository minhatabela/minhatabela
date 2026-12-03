import { eq, and } from 'drizzle-orm'
import type { Database } from '../db/client'
import { simulacao, partida, clube, sede } from '../db/schema'
import { PredictedMatch, Team, Venue } from '@minhatabela/domain'

export class PredictionRepository {
  constructor(private db: Database) {}

  async findByUser(userId: string, season: number): Promise<PredictedMatch[]> {
    const rows = await this.db
      .select()
      .from(simulacao)
      .where(and(eq(simulacao.userId, userId), eq(simulacao.season, season)))

    return rows.map(
      row =>
        new PredictedMatch(
          row.partidaId,
          season,
          new Team('', '', ''),
          new Team('', '', ''),
          undefined,
          undefined,
          undefined,
          row.golsMandante ?? undefined,
          row.golsVisitante ?? undefined,
          row.id
        )
    )
  }

  async upsert(input: {
    userId: string
    matchId: string
    homeGoals: number
    awayGoals: number
    season: number
  }): Promise<{ id: string }> {
    const existing = await this.db
      .select({ id: simulacao.id })
      .from(simulacao)
      .where(
        and(eq(simulacao.userId, input.userId), eq(simulacao.partidaId, input.matchId))
      )
      .limit(1)

    if (existing.length > 0) {
      await this.db
        .update(simulacao)
        .set({
          golsMandante: input.homeGoals,
          golsVisitante: input.awayGoals,
          updatedAt: new Date()
        })
        .where(eq(simulacao.id, existing[0]!.id))
      return { id: existing[0]!.id }
    }

    const [inserted] = await this.db
      .insert(simulacao)
      .values({
        userId: input.userId,
        partidaId: input.matchId,
        golsMandante: input.homeGoals,
        golsVisitante: input.awayGoals,
        season: input.season
      })
      .returning({ id: simulacao.id })

    return { id: inserted!.id }
  }

  async deleteByIdAndUser(id: string, userId: string): Promise<void> {
    await this.db
      .delete(simulacao)
      .where(and(eq(simulacao.id, id), eq(simulacao.userId, userId)))
  }
}
