import { describe, expect, it } from 'vitest'
import { Match } from '../entities/Match'
import { Team } from '../entities/Team'
import { ScheduleStrengthService } from '../services/ScheduleStrength.service'
import type { StandingPosition } from '../dtos/StandingPosition.dto'

const team = (id: string) => new Team(id, id.toUpperCase(), `${id}.svg`)

const standing = (id: string, points: number, matches: number): StandingPosition => ({
  teamId: id,
  team: id.toUpperCase(),
  emblem: `${id}.svg`,
  points,
  matches,
  wins: 0,
  draws: 0,
  losses: 0,
  proGoals: 0,
  conGoals: 0,
  diffGoals: 0,
  perf: 0
})

let matchId = 0
const match = (home: string, away: string, homeGoals?: number, awayGoals?: number) =>
  new Match(
    `m${++matchId}`,
    2026,
    team(home),
    team(away),
    1,
    undefined,
    undefined,
    homeGoals,
    awayGoals
  )

describe('ScheduleStrengthService', () => {
  it('returns empty when no remaining matches', () => {
    const matches = [match('a', 'b', 1, 0), match('b', 'a', 2, 1)]
    const standings = [standing('a', 6, 2), standing('b', 0, 2)]

    const result = ScheduleStrengthService.compute(matches, standings)
    expect(result).toEqual([])
  })

  it('calculates IDT from opponent performance', () => {
    const matches = [match('a', 'b', 2, 0), match('b', 'c', 1, 1), match('a', 'c'), match('c', 'a')]
    const standings = [standing('a', 3, 1), standing('b', 1, 2), standing('c', 1, 1)]

    const result = ScheduleStrengthService.compute(matches, standings)

    expect(result.length).toBe(2)
    const teamA = result.find(r => r.teamId === 'a')
    const teamC = result.find(r => r.teamId === 'c')
    expect(teamA).toBeDefined()
    expect(teamC).toBeDefined()
    expect(teamA!.remainingMatches).toBe(2)
    expect(teamC!.remainingMatches).toBe(2)
    expect(teamA!.idt).toBeGreaterThan(0)
  })

  it('sorts by IDT descending', () => {
    const matches = [match('a', 'b'), match('c', 'b')]
    const standings = [standing('a', 30, 10), standing('b', 15, 10), standing('c', 5, 10)]

    const result = ScheduleStrengthService.compute(matches, standings)
    expect(result[0]!.idt).toBeGreaterThanOrEqual(result[1]!.idt)
  })

  it('identifies hardest and easiest opponents', () => {
    const matches = [match('a', 'b'), match('a', 'c')]
    const standings = [standing('a', 20, 10), standing('b', 30, 10), standing('c', 5, 10)]

    const result = ScheduleStrengthService.compute(matches, standings)
    const teamA = result.find(r => r.teamId === 'a')
    expect(teamA!.hardestOpponent?.team).toBe('B')
    expect(teamA!.easiestOpponent?.team).toBe('C')
  })

  it('counts home and away remaining', () => {
    const matches = [match('a', 'b'), match('a', 'c'), match('c', 'a')]
    const standings = [standing('a', 10, 5), standing('b', 10, 5), standing('c', 10, 5)]

    const result = ScheduleStrengthService.compute(matches, standings)
    const teamA = result.find(r => r.teamId === 'a')
    expect(teamA!.remainingHome).toBe(2)
    expect(teamA!.remainingAway).toBe(1)
  })
})
