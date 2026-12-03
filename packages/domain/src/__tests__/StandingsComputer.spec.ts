import { describe, expect, it } from 'vitest'
import { Match } from '../entities/Match'
import { Team } from '../entities/Team'
import { HomeAwayEnum } from '../enums/HomeAway.enum'
import { TurnReturnEnum } from '../enums/TurnReturn.enum'
import type { StandingsFilters } from '../dtos/StandingsFilters.dto'
import { StandingsComputer } from '../services/StandingsComputer'

const makeTeam = (id: string) => new Team(id, id.toUpperCase(), `${id}.svg`)

let matchId = 0
const makeMatch = (home: Team, away: Team, homeGoals?: number, awayGoals?: number, round = 1) =>
  new Match(`m${++matchId}`, 2026, home, away, round, undefined, undefined, homeGoals, awayGoals)

const defaultFilters: StandingsFilters = {
  homeAway: HomeAwayEnum.ALL,
  turnReturn: TurnReturnEnum.BOTH,
  peakRound: undefined
}

const compute = (matches: Match[], teams: Team[], filters = defaultFilters) =>
  new StandingsComputer(matches, teams, filters).compute()

describe('StandingsComputer', () => {
  it('orders teams by points descending', () => {
    const a = makeTeam('a')
    const b = makeTeam('b')
    const c = makeTeam('c')
    const matches = [makeMatch(a, b, 1, 0), makeMatch(b, c, 1, 0), makeMatch(c, a, 0, 2)]
    const result = compute(matches, [a, b, c])

    expect(result.map(r => r.teamId)).toEqual(['a', 'b', 'c'])
    expect(result[0]!.points).toBe(6)
  })

  it('includes all teams even with no matches', () => {
    const a = makeTeam('a')
    const b = makeTeam('b')
    const result = compute([], [a, b])

    expect(result).toHaveLength(2)
    expect(result.every(r => r.points === 0)).toBe(true)
  })

  it('excludes unscored matches', () => {
    const a = makeTeam('a')
    const b = makeTeam('b')
    const result = compute([makeMatch(a, b, 2, 0), makeMatch(a, b)], [a, b])

    expect(result.find(r => r.teamId === 'a')!.matches).toBe(1)
  })
})
