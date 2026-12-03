import { describe, expect, it } from 'vitest'
import { Match } from '~~/layers/shared/entities/Match'
import { Team } from '~~/layers/shared/entities/Team'
import { HomeAwayEnum } from '~~/layers/standings/application/enums/HomeAway.enum'
import { HomeAwayMatchesFactory } from '../HomeAwayMatches.factory'

const teamA = new Team('team-a', 'Team A', 'emblem-a.png')
const teamB = new Team('team-b', 'Team B', 'emblem-b.png')
const teamC = new Team('team-c', 'Team C', 'emblem-c.png')

const matchHome = new Match('m1', 2025, teamA, teamB, 1)
const matchAway = new Match('m2', 2025, teamB, teamA, 2)
const matchUnrelated = new Match('m3', 2025, teamB, teamC, 3)

const allMatches = [matchHome, matchAway, matchUnrelated]

describe('HomeAwayMatchesFactory', () => {
  it('returns only home matches for the team', () => {
    const result = HomeAwayMatchesFactory.make(teamA, allMatches, HomeAwayEnum.HOME)
    expect(result).toEqual([matchHome])
  })

  it('returns only away matches for the team', () => {
    const result = HomeAwayMatchesFactory.make(teamA, allMatches, HomeAwayEnum.AWAY)
    expect(result).toEqual([matchAway])
  })

  it('returns all matches for HomeAwayEnum.ALL', () => {
    const result = HomeAwayMatchesFactory.make(teamA, allMatches, HomeAwayEnum.ALL)
    expect(result).toEqual(allMatches)
  })

  it('returns empty array when team has no home matches', () => {
    const result = HomeAwayMatchesFactory.make(teamC, allMatches, HomeAwayEnum.HOME)
    expect(result).toEqual([])
  })

  it('returns empty array when team has no away matches', () => {
    const result = HomeAwayMatchesFactory.make(teamC, allMatches, HomeAwayEnum.AWAY)
    expect(result).toEqual([matchUnrelated])
  })
})
