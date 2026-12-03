import type { Match } from '../entities/Match'
import type { StandingPosition } from './StandingPosition.dto'
import type { QualificationZone } from './QualificationZone.dto'
import type { PromotedTeam } from './PromotedTeam.dto'

export interface SummaryTeam extends StandingPosition {
  position: number
  zone: QualificationZone
  clinched: boolean
}

export interface TeamHighlight {
  team: SummaryTeam
  value: number
}

export interface SeasonHighlights {
  bestAttack: TeamHighlight | undefined
  bestDefense: TeamHighlight | undefined
  mostWins: TeamHighlight | undefined
  biggestWin: Match | undefined
  totalGoals: number
  goalsPerMatch: number
}

export interface NextSeasonTeam {
  teamId: string
  team: string
  emblem: string
  promoted: boolean
}

export interface SeasonSummary {
  finished: boolean
  playedMatches: number
  remainingMatches: number
  nextMatchDate: Date | undefined
  champion: SummaryTeam | undefined
  libertadoresGroups: SummaryTeam[]
  libertadoresPreliminary: SummaryTeam[]
  sudamericana: SummaryTeam[]
  relegated: SummaryTeam[]
  promoted: PromotedTeam[]
  highlights: SeasonHighlights
  nextSeason: NextSeasonTeam[]
}
