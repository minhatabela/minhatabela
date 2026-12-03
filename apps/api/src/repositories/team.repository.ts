import { eq } from 'drizzle-orm'
import { Team } from '@minhatabela/domain'
import type { Database } from '../db/client'
import { clube } from '../db/schema'

export class TeamRepository {
  constructor(private db: Database) {}

  async findActive(): Promise<Team[]> {
    const rows = await this.db
      .select()
      .from(clube)
      .where(eq(clube.archived, false))

    return rows.map(row => new Team(row.id, row.nomePopular ?? '', row.escudo ?? ''))
  }
}
