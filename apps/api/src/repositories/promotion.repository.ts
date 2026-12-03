import { eq } from 'drizzle-orm'
import { Team, type PromotedTeam, type PromotionRouteEnum } from '@minhatabela/domain'
import type { Database } from '../db/client'
import { seasonPromotion, clube } from '../db/schema'

export class PromotionRepository {
  constructor(private db: Database) {}

  async findBySeason(season: number): Promise<PromotedTeam[]> {
    const rows = await this.db
      .select({
        teamId: seasonPromotion.team,
        divisionPosition: seasonPromotion.divisionPosition,
        route: seasonPromotion.route,
        teamName: clube.nomePopular,
        teamEmblem: clube.escudo
      })
      .from(seasonPromotion)
      .innerJoin(clube, eq(seasonPromotion.team, clube.id))
      .where(eq(seasonPromotion.season, season))

    return rows.map(row => ({
      team: new Team(row.teamId, row.teamName ?? '', row.teamEmblem ?? ''),
      divisionPosition: row.divisionPosition,
      route: row.route as PromotionRouteEnum
    }))
  }
}
