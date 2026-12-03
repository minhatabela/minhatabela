import type { SeasonSummary } from '@minhatabela/domain'
import type { ApiClient } from './ApiClient'

export class HttpSeasonRepository {
  constructor(private api: ApiClient) {}

  async getSummary(season: number): Promise<SeasonSummary> {
    return this.api.get<SeasonSummary>('/api/season/summary', {
      season: String(season)
    })
  }
}
