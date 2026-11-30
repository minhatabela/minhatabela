import { describe, expect, it } from 'vitest'
import { Match } from '~~/layers/shared/entities/Match'
import { Team } from '~~/layers/shared/entities/Team'
import type { StandingPositon } from '~~/layers/standings/domain/dtos/StandingPosition.dto'
import type { QualificationZone } from '~~/layers/standings/domain/dtos/QualificationZone.dto'
import { StandingPositionColorEnum } from '~~/layers/standings/domain/enums/StandingsPositionColor.enum'
import { PromotionRouteEnum } from '../../enums/PromotionRoute.enum'
import { SeasonSummaryService } from '../SeasonSummary.service'

const { LIBERTADORES, PRE_LIBERTADORES, SUDAMERICANA, NEUTRAL, RELEGATION } =
  StandingPositionColorEnum

const team = (id: string) => new Team(id, id.toUpperCase(), `${id}.svg`)

const position = (
  id: string,
  points: number,
  overrides: Partial<StandingPositon> = {}
): StandingPositon => ({
  teamId: id,
  team: id.toUpperCase(),
  emblem: `${id}.svg`,
  points,
  wins: 0,
  draws: 0,
  losses: 0,
  proGoals: 0,
  conGoals: 0,
  diffGoals: 0,
  matches: 0,
  perf: 0,
  ...overrides
})

const zone = (color: StandingPositionColorEnum): QualificationZone => ({
  color,
  title: color === NEUTRAL ? null : color,
  details: [],
  highlighted: false
})

let matchId = 0
const match = (home: string, away: string, homeGoals?: number, awayGoals?: number) =>
  new Match(
    `m${++matchId}`,
    2026,
    team(home),
    team(away),
    38,
    new Date('2026-12-02T22:30:00Z'),
    undefined,
    homeGoals,
    awayGoals
  )

const standings = [
  position('a', 80, { proGoals: 70, conGoals: 30, wins: 25 }),
  position('b', 75, { proGoals: 72, conGoals: 35, wins: 22 }),
  position('c', 60, { proGoals: 50, conGoals: 28, wins: 17 }),
  position('d', 50, { conGoals: 40 }),
  position('e', 40, { conGoals: 45 }),
  position('f', 38, { conGoals: 60 })
]

const zones = [
  zone(LIBERTADORES),
  zone(LIBERTADORES),
  zone(PRE_LIBERTADORES),
  zone(SUDAMERICANA),
  zone(NEUTRAL),
  zone(RELEGATION)
]

const promoted = [
  { team: team('y'), divisionPosition: 2, route: PromotionRouteEnum.DIRECT },
  { team: team('x'), divisionPosition: 1, route: PromotionRouteEnum.DIRECT }
]

const summarize = (matches: Match[]) =>
  SeasonSummaryService.compute({ standings, zones, matches, promoted, relegationSlots: 1 })

describe('SeasonSummaryService', () => {
  it('groups teams by qualification zone', () => {
    const summary = summarize([match('a', 'b', 2, 0)])

    expect(summary.libertadoresGroups.map(t => t.teamId)).toEqual(['a', 'b'])
    expect(summary.libertadoresPreliminary.map(t => t.teamId)).toEqual(['c'])
    expect(summary.sudamericana.map(t => t.teamId)).toEqual(['d'])
    expect(summary.relegated.map(t => t.teamId)).toEqual(['f'])
    expect(summary.libertadoresGroups[1]!.position).toBe(2)
  })

  it('marks the season as finished when every match has a result', () => {
    const summary = summarize([match('a', 'b', 1, 1)])

    expect(summary.finished).toBe(true)
    expect(summary.remainingMatches).toBe(0)
    expect(summary.champion?.clinched).toBe(true)
    expect(summary.relegated.every(t => t.clinched)).toBe(true)
  })

  it('clinches the title when no one can reach the leader', () => {
    const summary = summarize([match('a', 'c'), match('b', 'd')])

    expect(summary.finished).toBe(false)
    expect(summary.remainingMatches).toBe(2)
    expect(summary.champion?.teamId).toBe('a')
    expect(summary.champion?.clinched).toBe(true)
  })

  it('keeps the title open while the runner-up can still overtake', () => {
    const summary = SeasonSummaryService.compute({
      standings: [position('a', 80), position('b', 78), position('c', 10)],
      zones: [zone(LIBERTADORES), zone(LIBERTADORES), zone(RELEGATION)],
      matches: [match('b', 'c')],
      promoted: [],
      relegationSlots: 1
    })

    expect(summary.champion?.clinched).toBe(false)
    expect(summary.relegated[0]!.clinched).toBe(true)
  })

  it('keeps relegation open while the team can still escape', () => {
    const summary = SeasonSummaryService.compute({
      standings: [position('a', 80), position('b', 39), position('c', 38)],
      zones: [zone(LIBERTADORES), zone(NEUTRAL), zone(RELEGATION)],
      matches: [match('c', 'a')],
      promoted: [],
      relegationSlots: 1
    })

    expect(summary.relegated[0]!.clinched).toBe(false)
  })

  it('builds next season with the survivors and the promoted clubs in Série B order', () => {
    const summary = summarize([])

    expect(summary.promoted.map(p => p.team.id)).toEqual(['x', 'y'])
    expect(summary.nextSeason.map(t => t.teamId)).toEqual(['a', 'b', 'c', 'd', 'e', 'y', 'x'])
    expect(summary.nextSeason.filter(t => t.promoted)).toHaveLength(2)
  })

  it('computes season highlights', () => {
    const summary = summarize([match('a', 'b', 5, 1), match('c', 'd', 4, 0), match('e', 'f', 1, 1)])

    expect(summary.highlights.bestAttack).toMatchObject({ team: { teamId: 'b' }, value: 72 })
    expect(summary.highlights.bestDefense).toMatchObject({ team: { teamId: 'c' }, value: 28 })
    expect(summary.highlights.mostWins).toMatchObject({ team: { teamId: 'a' }, value: 25 })
    expect(summary.highlights.biggestWin?.homeTeam.id).toBe('a')
    expect(summary.highlights.totalGoals).toBe(12)
    expect(summary.highlights.goalsPerMatch).toBe(4)
  })
})
