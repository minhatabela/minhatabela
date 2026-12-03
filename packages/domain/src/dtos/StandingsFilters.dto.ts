import type { HomeAwayEnum } from '../enums/HomeAway.enum'
import type { TurnReturnEnum } from '../enums/TurnReturn.enum'

export interface StandingsFilters {
  homeAway: HomeAwayEnum
  turnReturn: TurnReturnEnum
  peakRound?: number
}
