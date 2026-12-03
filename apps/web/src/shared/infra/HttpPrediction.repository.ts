import type { ApiClient } from './ApiClient'

export interface PredictionResponse {
  matchId: string
  predictionId: string
  homeGoals?: number
  awayGoals?: number
}

export class HttpPredictionRepository {
  constructor(private api: ApiClient) {}

  async findByUser(season: number): Promise<PredictionResponse[]> {
    return this.api.get<PredictionResponse[]>('/api/predictions', {
      season: String(season)
    })
  }

  async upsert(matchId: string, homeGoals: number, awayGoals: number): Promise<{ id: string }> {
    return this.api.put<{ id: string }>(`/api/predictions/${matchId}`, {
      homeGoals,
      awayGoals
    })
  }

  async remove(id: string): Promise<void> {
    return this.api.delete(`/api/predictions/${id}`)
  }
}
