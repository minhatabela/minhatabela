import { maxBy, minBy } from 'lodash'
import type { Match } from '~~/layers/shared/entities/Match'
import type { StandingPositon } from '~~/layers/standings/domain/dtos/StandingPosition.dto'
import type { QualificationZone } from '~~/layers/standings/domain/dtos/QualificationZone.dto'
import { StandingPositionColorEnum } from '~~/layers/standings/domain/enums/StandingsPositionColor.enum'
import type { PromotedTeam } from '../dtos/PromotedTeam.dto'
import type {
  NextSeasonTeam,
  SeasonHighlights,
  SeasonSummary,
  SummaryTeam,
  TeamHighlight
} from '../dtos/SeasonSummary.dto'

export type SeasonSummaryInput = {
  standings: StandingPositon[]
  zones: QualificationZone[]
  matches: Match[]
  promoted: PromotedTeam[]
  relegationSlots: number
}

export class SeasonSummaryService {
  static compute({
    standings,
    zones,
    matches,
    promoted,
    relegationSlots
  }: SeasonSummaryInput): SeasonSummary {
    const pending = matches.filter(match => !match.isFinished)
    const finishedMatches = matches.filter(match => match.isFinished)
    const finished = matches.length > 0 && pending.length === 0

    const remainingOf = (teamId: string) =>
      pending.filter(match => match.homeTeam.id === teamId || match.awayTeam.id === teamId).length
    const maxPointsOf = (position: StandingPositon) =>
      position.points + 3 * remainingOf(position.teamId)

    const teams: SummaryTeam[] = standings.map((position, index) => ({
      ...position,
      position: index + 1,
      zone: zones[index]!,
      clinched: finished
    }))

    const leader = teams[0]
    const champion: SummaryTeam | null = leader
      ? {
          ...leader,
          clinched: finished || teams.slice(1).every(other => leader.points > maxPointsOf(other))
        }
      : null

    const relegatedFrom = teams.length - relegationSlots
    const relegated = teams.slice(relegatedFrom).map(team => ({
      ...team,
      clinched:
        finished ||
        teams.filter(other => other.teamId !== team.teamId && other.points > maxPointsOf(team))
          .length >= relegatedFrom
    }))
    const relegatedIds = new Set(relegated.map(team => team.teamId))

    const byColor = (color: StandingPositionColorEnum) =>
      teams.filter(team => team.zone.color === color)

    const nextSeason: NextSeasonTeam[] = [
      ...teams
        .filter(team => !relegatedIds.has(team.teamId))
        .map(team => ({
          teamId: team.teamId,
          team: team.team,
          emblem: team.emblem,
          promoted: false
        })),
      ...promoted.map(({ team }) => ({
        teamId: team.id,
        team: team.name,
        emblem: team.emblem,
        promoted: true
      }))
    ]

    return {
      finished,
      playedMatches: finishedMatches.length,
      remainingMatches: pending.length,
      nextMatchDate:
        minBy(
          pending.filter(match => match.date),
          match => match.date!.getTime()
        )?.date ?? null,
      champion,
      libertadoresGroups: byColor(StandingPositionColorEnum.LIBERTADORES),
      libertadoresPreliminary: byColor(StandingPositionColorEnum.PRE_LIBERTADORES),
      sudamericana: byColor(StandingPositionColorEnum.SUDAMERICANA),
      relegated,
      promoted: [...promoted].sort((a, b) => a.divisionPosition - b.divisionPosition),
      highlights: this.highlights(teams, finishedMatches),
      nextSeason
    }
  }

  private static highlights(teams: SummaryTeam[], finishedMatches: Match[]): SeasonHighlights {
    const pick = (
      value: (team: SummaryTeam) => number,
      best: (a: number, b: number) => boolean
    ): TeamHighlight | null => {
      const team = teams.reduce<SummaryTeam | null>(
        (current, candidate) =>
          !current || best(value(candidate), value(current)) ? candidate : current,
        null
      )
      return team ? { team, value: value(team) } : null
    }

    const totalGoals = finishedMatches.reduce(
      (sum, match) => sum + match.homeGoals! + match.awayGoals!,
      0
    )

    const biggestWin =
      maxBy(
        finishedMatches.filter(match => match.homeGoals !== match.awayGoals),
        match =>
          Math.abs(match.homeGoals! - match.awayGoals!) * 100 + match.homeGoals! + match.awayGoals!
      ) ?? null

    return {
      bestAttack: pick(
        team => team.proGoals,
        (a, b) => a > b
      ),
      bestDefense: pick(
        team => team.conGoals,
        (a, b) => a < b
      ),
      mostWins: pick(
        team => team.wins,
        (a, b) => a > b
      ),
      biggestWin,
      totalGoals,
      goalsPerMatch: finishedMatches.length
        ? Math.round((totalGoals / finishedMatches.length) * 100) / 100
        : 0
    }
  }
}
