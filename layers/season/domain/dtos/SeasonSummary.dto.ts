import type { Match } from '~~/layers/shared/entities/Match'
import type { StandingPositon } from '~~/layers/standings/domain/dtos/StandingPosition.dto'
import type { QualificationZone } from '~~/layers/standings/domain/dtos/QualificationZone.dto'
import type { PromotedTeam } from './PromotedTeam.dto'

export type SummaryTeam = StandingPositon & {
  position: number
  zone: QualificationZone
  clinched: boolean
}

export type TeamHighlight = {
  team: SummaryTeam
  value: number
}

export type SeasonHighlights = {
  bestAttack: TeamHighlight | null
  bestDefense: TeamHighlight | null
  mostWins: TeamHighlight | null
  biggestWin: Match | null
  totalGoals: number
  goalsPerMatch: number
}

export type NextSeasonTeam = {
  teamId: string
  team: string
  emblem: string
  promoted: boolean
}

export type SeasonSummary = {
  finished: boolean
  playedMatches: number
  remainingMatches: number
  nextMatchDate: Date | null
  champion: SummaryTeam | null
  libertadoresGroups: SummaryTeam[]
  libertadoresPreliminary: SummaryTeam[]
  sudamericana: SummaryTeam[]
  relegated: SummaryTeam[]
  promoted: PromotedTeam[]
  highlights: SeasonHighlights
  nextSeason: NextSeasonTeam[]
}
