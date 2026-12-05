import { desc, sql } from 'drizzle-orm'
import type { Database } from '../db/client'
import { partida } from '../db/schema'

export class SeasonRepository {
  constructor(private db: Database) {}

  async findActiveSeason(): Promise<number> {
    const [row] = await this.db
      .select({ season: partida.season })
      .from(partida)
      .groupBy(partida.season)
      .orderBy(desc(partida.season))
      .limit(1)

    return row?.season ?? new Date().getFullYear()
  }
}
