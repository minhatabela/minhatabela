import { describe, expect, it } from 'vitest'
import { Match } from '~~/layers/shared/entities/Match'
import { Team } from '~~/layers/shared/entities/Team'
import { HomeAwayEnum } from '../../../application/enums/HomeAway.enum'
import { TurnReturnEnum } from '../../../application/enums/TurnReturn.enum'
import type { StandingsFiltersDto } from '../../../application/dtos/StandingsFilters.dto'
import { Standings } from '../Standings'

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

const getStandings = (matches: Match[], teams: Team[], filters = defaultFilters) =>
  new Standings(matches, teams, filters).getStandings()

describe('Standings', () => {
  it('orders teams by points descending', () => {
    const a = makeTeam('a')
    const b = makeTeam('b')
    const c = makeTeam('c')
    const matches = [
      makeMatch(a, b, 1, 0),
      makeMatch(b, c, 1, 0),
      makeMatch(c, a, 0, 2)
    ]
    const result = getStandings(matches, [a, b, c])

    expect(result.map(r => r.teamId)).toEqual(['a', 'b', 'c'])
    expect(result[0]!.points).toBe(6)
    expect(result[1]!.points).toBe(3)
    expect(result[2]!.points).toBe(0)
  })

  it('breaks points ties by wins', () => {
    const x = makeTeam('x')
    const y = makeTeam('y')
    const z = makeTeam('z')
    const matches = [
      makeMatch(x, z, 0, 0),
      makeMatch(z, x, 0, 0),
      makeMatch(z, x, 0, 0),
      makeMatch(y, z, 2, 0),
      makeMatch(z, y, 1, 0)
    ]
    const result = getStandings(matches, [x, y, z])
    const xRow = result.find(r => r.teamId === 'x')!
    const yRow = result.find(r => r.teamId === 'y')!

    expect(xRow.points).toBe(3)
    expect(yRow.points).toBe(3)
    expect(yRow.wins).toBe(1)
    expect(xRow.wins).toBe(0)
    expect(result.indexOf(yRow)).toBeLessThan(result.indexOf(xRow))
  })

  it('breaks wins ties by goal difference', () => {
    const a = makeTeam('a')
    const b = makeTeam('b')
    const c = makeTeam('c')
    const matches = [
      makeMatch(a, c, 3, 0),
      makeMatch(b, c, 1, 0),
      makeMatch(a, b, 0, 1)
    ]
    const result = getStandings(matches, [a, b, c])

    expect(result[0]!.teamId).toBe('b')
    expect(result[1]!.teamId).toBe('a')
    expect(result[0]!.diffGoals).toBe(2)
    expect(result[1]!.diffGoals).toBe(2)
  })

  it('breaks goal-difference ties by pro goals', () => {
    const a = makeTeam('a')
    const b = makeTeam('b')
    const c = makeTeam('c')
    const d = makeTeam('d')
    const matches = [
      makeMatch(a, c, 3, 1),
      makeMatch(b, d, 2, 0),
      makeMatch(a, b, 0, 1),
      makeMatch(c, d, 0, 1)
    ]
    const result = getStandings(matches, [a, b, c, d])

    expect(result[0]!.teamId).toBe('b')
    expect(result[1]!.teamId).toBe('a')
    expect(result[0]!.proGoals).toBe(3)
    expect(result[1]!.proGoals).toBe(3)
  })

  it('includes all teams even with no matches', () => {
    const a = makeTeam('a')
    const b = makeTeam('b')
    const c = makeTeam('c')
    const result = getStandings([], [a, b, c])

    expect(result).toHaveLength(3)
    expect(result.every(r => r.points === 0)).toBe(true)
    expect(result.every(r => r.matches === 0)).toBe(true)
  })

  it('excludes unscored matches from all computed stats', () => {
    const a = makeTeam('a')
    const b = makeTeam('b')
    const matches = [
      makeMatch(a, b, 2, 0),
      makeMatch(a, b)
    ]
    const result = getStandings(matches, [a, b])

    expect(result.find(r => r.teamId === 'a')!.matches).toBe(1)
    expect(result.find(r => r.teamId === 'a')!.points).toBe(3)
  })

  it('returns a team with zero stats when it has no finished matches', () => {
    const a = makeTeam('a')
    const b = makeTeam('b')
    const result = getStandings([makeMatch(a, b)], [a, b])

    expect(result.find(r => r.teamId === 'a')!.points).toBe(0)
    expect(result.find(r => r.teamId === 'a')!.matches).toBe(0)
  })

  it('places team with most points first in a full table scenario', () => {
    const teams = Array.from({ length: 5 }, (_, i) => makeTeam(`t${i + 1}`))
    const [t1, t2, t3, t4, t5] = teams as [Team, Team, Team, Team, Team]
    const matches = [
      makeMatch(t1, t2, 2, 0),
      makeMatch(t1, t3, 1, 1),
      makeMatch(t4, t1, 0, 1),
      makeMatch(t2, t3, 1, 0),
      makeMatch(t4, t5, 2, 0),
      makeMatch(t5, t3, 0, 0)
    ]
    const result = getStandings(matches, teams)

    expect(result[0]!.teamId).toBe('t1')
    expect(result[0]!.points).toBe(7)
  })
})
