import type { StandingPosition, QualificationZone, StandingsFilters } from '@minhatabela/domain'
import { HomeAwayEnum, TurnReturnEnum } from '@minhatabela/domain'
import type { ApiClient } from './ApiClient'

export interface StandingsResponse {
  standings: StandingPosition[]
  zones: QualificationZone[]
}

export class HttpStandingsRepository {
  constructor(private api: ApiClient) {}

  async getWithZones(season: number, filters: StandingsFilters): Promise<StandingsResponse> {
    return this.api.get<StandingsResponse>('/api/standings', {
      season: String(season),
      homeAway: HomeAwayEnum[filters.homeAway],
      turnReturn: TurnReturnEnum[filters.turnReturn],
      peakRound: filters.peakRound ? String(filters.peakRound) : ''
    })
  }
}
