import { eq } from 'drizzle-orm'
import { QualificationRules, type Qualifier, type QualifierKindEnum } from '@minhatabela/domain'
import type { Database } from '../db/client'
import { seasonQualification, seasonQualifier } from '../db/schema'

export class QualificationRepository {
  constructor(private db: Database) {}

  async findRulesBySeason(season: number): Promise<QualificationRules | undefined> {
    const [row] = await this.db
      .select()
      .from(seasonQualification)
      .where(eq(seasonQualification.season, season))
      .limit(1)

    if (!row) return undefined

    return new QualificationRules({
      libertadoresGroupSlots: row.libertadoresGroupSlots,
      libertadoresPreliminarySlots: row.libertadoresPreliminarySlots,
      cupGroupSlots: row.cupGroupSlots,
      cupPreliminarySlots: row.cupPreliminarySlots,
      sudamericanaSlots: row.sudamericanaSlots,
      relegationSlots: row.relegationSlots
    })
  }

  async findQualifiersBySeason(season: number): Promise<Qualifier[]> {
    const rows = await this.db
      .select()
      .from(seasonQualifier)
      .where(eq(seasonQualifier.season, season))

    return rows.map(row => ({
      teamId: row.team,
      kind: row.kind as QualifierKindEnum
    }))
  }
}
