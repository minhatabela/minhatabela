import { describe, expect, it } from 'vitest'
import { Match } from '~~/layers/shared/entities/Match'
import { Team } from '~~/layers/shared/entities/Team'
import { TableViewEnum } from '~~/layers/standings/domain/enums/TableView.enum'
import { StandingsMatchesFactory } from '../StandingsMatches.factory'

const home = new Team('h', 'Home', 'h.png')
const away = new Team('a', 'Away', 'a.png')

const finished1 = new Match('m1', 2025, home, away, 1, undefined, undefined, 2, 1)
const finished2 = new Match('m2', 2025, home, away, 2, undefined, undefined, 0, 0)
const unfinished1 = new Match('m3', 2025, home, away, 3)
const unfinished2 = new Match('m4', 2025, home, away, 4)

const officialMatches = [finished1, finished2]
const predictedMatches = [finished1, finished2, unfinished1, unfinished2]

describe('StandingsMatchesFactory', () => {
  it('returns officialMatches for OFICIAL view', () => {
    const result = StandingsMatchesFactory.make(
      TableViewEnum.OFICIAL,
      officialMatches,
      predictedMatches
    )
    expect(result).toEqual(officialMatches)
  })

  it('returns predictedMatches for SIMULADA view', () => {
    const result = StandingsMatchesFactory.make(
      TableViewEnum.SIMULADA,
      officialMatches,
      predictedMatches
    )
    expect(result).toEqual(predictedMatches)
  })

  it('returns merged matches for OFICIAL_SIMULADA view', () => {
    const result = StandingsMatchesFactory.make(
      TableViewEnum.OFICIAL_SIMULADA,
      officialMatches,
      predictedMatches
    )
    expect(result).toContain(finished1)
    expect(result).toContain(finished2)
    expect(result).toContain(unfinished1)
    expect(result).toContain(unfinished2)
  })

  it('does not duplicate finished matches in OFICIAL_SIMULADA view', () => {
    const result = StandingsMatchesFactory.make(
      TableViewEnum.OFICIAL_SIMULADA,
      officialMatches,
      predictedMatches
    )
    const ids = result.map(m => m.id)
    expect(ids.filter(id => id === 'm1').length).toBe(1)
    expect(ids.filter(id => id === 'm2').length).toBe(1)
  })

  it('returns empty array for OFICIAL when officialMatches is empty', () => {
    const result = StandingsMatchesFactory.make(TableViewEnum.OFICIAL, [], predictedMatches)
    expect(result).toEqual([])
  })

  it('returns empty array for SIMULADA when predictedMatches is empty', () => {
    const result = StandingsMatchesFactory.make(TableViewEnum.SIMULADA, officialMatches, [])
    expect(result).toEqual([])
  })
})
