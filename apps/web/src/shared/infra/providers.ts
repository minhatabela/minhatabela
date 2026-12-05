import type { InjectionKey } from 'vue'
import { ApiClient } from './ApiClient'
import { HttpStandingsRepository } from './HttpStandings.repository'
import { HttpMatchRepository } from './HttpMatch.repository'
import { HttpPredictionRepository } from './HttpPrediction.repository'
import { HttpSeasonRepository } from './HttpSeason.repository'
import { HttpScheduleStrengthRepository } from './HttpScheduleStrength.repository'

export const standingsRepoKey: InjectionKey<HttpStandingsRepository> = Symbol('standingsRepo')
export const matchRepoKey: InjectionKey<HttpMatchRepository> = Symbol('matchRepo')
export const predictionRepoKey: InjectionKey<HttpPredictionRepository> = Symbol('predictionRepo')
export const seasonRepoKey: InjectionKey<HttpSeasonRepository> = Symbol('seasonRepo')
export const scheduleStrengthRepoKey: InjectionKey<HttpScheduleStrengthRepository> =
  Symbol('scheduleStrengthRepo')

export function createRepositories(getToken: () => Promise<string | undefined>) {
  const apiUrl = import.meta.env.VITE_API_URL ?? 'http://localhost:8787'
  const api = new ApiClient(apiUrl, getToken)

  return {
    standings: new HttpStandingsRepository(api),
    matches: new HttpMatchRepository(api),
    predictions: new HttpPredictionRepository(api),
    season: new HttpSeasonRepository(api),
    scheduleStrength: new HttpScheduleStrengthRepository(api)
  }
}
