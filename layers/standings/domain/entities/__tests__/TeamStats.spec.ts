import { describe, expect, it } from 'vitest'
import { Match } from '~~/layers/shared/entities/Match'
import { Team } from '~~/layers/shared/entities/Team'
import { HomeAwayEnum } from '../../../application/enums/HomeAway.enum'
import { TurnReturnEnum } from '../../../application/enums/TurnReturn.enum'
import type { StandingsFiltersDto } from '../../../application/dtos/StandingsFilters.dto'
import { TeamStats } from '../TeamStats'

const makeTeam = (id: string) => new Team(id, id.toUpperCase(), `${id}.svg`)

let matchId = 0
const makeMatch = (
  home: Team,
  away: Team,
  homeGoals?: number,
  awayGoals?: number,
  round = 1
) =>
  new Match(`m${++matchId}`, 2026, home, away, round, undefined, undefined, homeGoals, awayGoals)

const defaultFilters: StandingsFiltersDto = {
  homeAway: HomeAwayEnum.ALL,
  turnReturn: TurnReturnEnum.BOTH,
  peakRound: undefined
}

const makeStats = (team: Team, matches: Match[], filters = defaultFilters) =>
  new TeamStats(team, matches, filters)

describe('TeamStats', () => {
  it('scores 3 points for a win', () => {
    const team = makeTeam('a')
    const opponent = makeTeam('b')
    const stats = makeStats(team, [makeMatch(team, opponent, 2, 0)])

    expect(stats.points).toBe(3)
    expect(stats.wins).toBe(1)
    expect(stats.draws).toBe(0)
    expect(stats.losses).toBe(0)
  })

  it('scores 1 point for a draw', () => {
    const team = makeTeam('a')
    const opponent = makeTeam('b')
    const stats = makeStats(team, [makeMatch(team, opponent, 1, 1)])

    expect(stats.points).toBe(1)
    expect(stats.wins).toBe(0)
    expect(stats.draws).toBe(1)
    expect(stats.losses).toBe(0)
  })

  it('scores 0 points for a loss', () => {
    const team = makeTeam('a')
    const opponent = makeTeam('b')
    const stats = makeStats(team, [makeMatch(team, opponent, 0, 2)])

    expect(stats.points).toBe(0)
    expect(stats.wins).toBe(0)
    expect(stats.draws).toBe(0)
    expect(stats.losses).toBe(1)
  })

  it('accumulates points across multiple matches', () => {
    const team = makeTeam('a')
    const b = makeTeam('b')
    const c = makeTeam('c')
    const matches = [
      makeMatch(team, b, 2, 0),
      makeMatch(c, team, 1, 1),
      makeMatch(team, c, 0, 1),
      makeMatch(b, team, 0, 3)
    ]
    const stats = makeStats(team, matches)

    expect(stats.wins).toBe(2)
    expect(stats.draws).toBe(1)
    expect(stats.losses).toBe(1)
    expect(stats.points).toBe(7)
  })

  it('counts pro goals from home and away matches', () => {
    const team = makeTeam('a')
    const opponent = makeTeam('b')
    const matches = [
      makeMatch(team, opponent, 3, 1),
      makeMatch(opponent, team, 0, 2)
    ]
    const stats = makeStats(team, matches)

    expect(stats.proGoals).toBe(5)
  })

  it('counts con goals from home and away matches', () => {
    const team = makeTeam('a')
    const opponent = makeTeam('b')
    const matches = [
      makeMatch(team, opponent, 3, 1),
      makeMatch(opponent, team, 0, 2)
    ]
    const stats = makeStats(team, matches)

    expect(stats.conGoals).toBe(1)
  })

  it('computes goal difference as pro minus con', () => {
    const team = makeTeam('a')
    const opponent = makeTeam('b')
    const matches = [
      makeMatch(team, opponent, 3, 1),
      makeMatch(opponent, team, 2, 0)
    ]
    const stats = makeStats(team, matches)

    expect(stats.proGoals).toBe(3)
    expect(stats.conGoals).toBe(3)
    expect(stats.diffGoals).toBe(0)
  })

  it('ignores matches without scores', () => {
    const team = makeTeam('a')
    const opponent = makeTeam('b')
    const matches = [
      makeMatch(team, opponent, 2, 1),
      makeMatch(team, opponent)
    ]
    const stats = makeStats(team, matches)

    expect(stats.matchesCount).toBe(1)
    expect(stats.points).toBe(3)
  })

  it('ignores matches the team does not participate in', () => {
    const team = makeTeam('a')
    const b = makeTeam('b')
    const c = makeTeam('c')
    const matches = [
      makeMatch(team, b, 1, 0),
      makeMatch(b, c, 3, 3)
    ]
    const stats = makeStats(team, matches)

    expect(stats.matchesCount).toBe(1)
    expect(stats.proGoals).toBe(1)
  })

  it('returns 0 performance when there are no matches', () => {
    const team = makeTeam('a')
    const stats = makeStats(team, [])

    expect(stats.perf).toBe(0)
  })

  it('computes performance as percentage of maximum points', () => {
    const team = makeTeam('a')
    const opponent = makeTeam('b')
    const matches = [
      makeMatch(team, opponent, 1, 0),
      makeMatch(opponent, team, 1, 1),
      makeMatch(team, opponent, 0, 2)
    ]
    const stats = makeStats(team, matches)

    expect(stats.points).toBe(4)
    expect(stats.matchesCount).toBe(3)
    expect(stats.perf).toBe(Math.floor((4 / 9) * 100))
  })

  it('returns full stats object from getTeamStats', () => {
    const team = makeTeam('a')
    const opponent = makeTeam('b')
    const stats = makeStats(team, [makeMatch(team, opponent, 2, 1)])

    const result = stats.getTeamStats

    expect(result.teamId).toBe('a')
    expect(result.team).toBe('A')
    expect(result.emblem).toBe('a.svg')
    expect(result.wins).toBe(1)
    expect(result.draws).toBe(0)
    expect(result.losses).toBe(0)
    expect(result.proGoals).toBe(2)
    expect(result.conGoals).toBe(1)
    expect(result.diffGoals).toBe(1)
    expect(result.points).toBe(3)
    expect(result.matches).toBe(1)
  })

  it('filters to home-only matches when homeAway is HOME', () => {
    const team = makeTeam('a')
    const opponent = makeTeam('b')
    const filters: StandingsFiltersDto = {
      homeAway: HomeAwayEnum.HOME,
      turnReturn: TurnReturnEnum.BOTH,
      peakRound: undefined
    }
    const matches = [
      makeMatch(team, opponent, 3, 0),
      makeMatch(opponent, team, 1, 2)
    ]
    const stats = makeStats(team, matches, filters)

    expect(stats.matchesCount).toBe(1)
    expect(stats.proGoals).toBe(3)
    expect(stats.wins).toBe(1)
  })

  it('filters to away-only matches when homeAway is AWAY', () => {
    const team = makeTeam('a')
    const opponent = makeTeam('b')
    const filters: StandingsFiltersDto = {
      homeAway: HomeAwayEnum.AWAY,
      turnReturn: TurnReturnEnum.BOTH,
      peakRound: undefined
    }
    const matches = [
      makeMatch(team, opponent, 3, 0),
      makeMatch(opponent, team, 1, 2)
    ]
    const stats = makeStats(team, matches, filters)

    expect(stats.matchesCount).toBe(1)
    expect(stats.proGoals).toBe(2)
    expect(stats.wins).toBe(1)
  })

  it('limits matches up to peakRound when set', () => {
    const team = makeTeam('a')
    const opponent = makeTeam('b')
    const filters: StandingsFiltersDto = {
      homeAway: HomeAwayEnum.ALL,
      turnReturn: TurnReturnEnum.BOTH,
      peakRound: 5
    }
    const matches = [
      makeMatch(team, opponent, 1, 0, 3),
      makeMatch(team, opponent, 0, 1, 7)
    ]
    const stats = makeStats(team, matches, filters)

    expect(stats.matchesCount).toBe(1)
    expect(stats.wins).toBe(1)
  })
})
