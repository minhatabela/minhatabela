import type { ApiClient } from './ApiClient'

export interface MatchResponse {
  id: string
  season: number
  homeTeam: { id: string; name: string; emblem: string }
  awayTeam: { id: string; name: string; emblem: string }
  round?: number
  date?: string
  venue?: { id: string; name: string }
  homeGoals?: number
  awayGoals?: number
}

export class HttpMatchRepository {
  constructor(private api: ApiClient) {}

  async findBySeason(season: number, round?: number): Promise<MatchResponse[]> {
    const params: Record<string, string> = { season: String(season) }
    if (round !== undefined) params.round = String(round)
    return this.api.get<MatchResponse[]>('/api/matches', params)
  }
}
