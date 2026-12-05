import type { ScheduleStrengthResult } from '@minhatabela/domain'
import type { ApiClient } from './ApiClient'

export class HttpScheduleStrengthRepository {
  constructor(private api: ApiClient) {}

  async get(season: number): Promise<ScheduleStrengthResult[]> {
    return this.api.get<ScheduleStrengthResult[]>('/api/schedule-strength', {
      season: String(season)
    })
  }
}
