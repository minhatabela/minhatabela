import { describe, expect, it } from 'vitest'
import { Match } from '~~/layers/shared/entities/Match'
import { Team } from '~~/layers/shared/entities/Team'
import { OfficialPredictedMatchesStrategy } from '../OfficialPredictedMatches.strategy'

const home = new Team('h', 'Home', 'h.png')
const away = new Team('a', 'Away', 'a.png')

const finished = (id: string, round: number) =>
  new Match(id, 2025, home, away, round, undefined, undefined, 1, 0)

const unfinished = (id: string, round: number) =>
  new Match(id, 2025, home, away, round)

describe('OfficialPredictedMatchesStrategy', () => {
  it('returns only finished official matches combined with unfinished predicted matches', () => {
    const officialFinished1 = finished('m1', 1)
    const officialFinished2 = finished('m2', 2)
    const officialUnfinished = unfinished('m3', 3)
    const predictedUnfinished = unfinished('m3', 3)
    const predictedUnfinished2 = unfinished('m4', 4)

    const strategy = new OfficialPredictedMatchesStrategy(
      [officialFinished1, officialFinished2, officialUnfinished],
      [predictedUnfinished, predictedUnfinished2]
    )

    const result = strategy.getMatches()

    expect(result).toContain(officialFinished1)
    expect(result).toContain(officialFinished2)
    expect(result).not.toContain(officialUnfinished)
    expect(result).toContain(predictedUnfinished2)
  })

  it('gives precedence to finished official matches over predicted matches with the same id', () => {
    const officialMatch = finished('m1', 1)
    const predictedMatch = unfinished('m1', 1)

    const strategy = new OfficialPredictedMatchesStrategy([officialMatch], [predictedMatch])
    const result = strategy.getMatches()

    expect(result).toContain(officialMatch)
    expect(result).not.toContain(predictedMatch)
    expect(result.length).toBe(1)
  })

  it('returns all predicted matches when officialMatches is empty', () => {
    const p1 = unfinished('m1', 1)
    const p2 = unfinished('m2', 2)

    const strategy = new OfficialPredictedMatchesStrategy([], [p1, p2])
    const result = strategy.getMatches()

    expect(result).toContain(p1)
    expect(result).toContain(p2)
  })

  it('returns empty array when both arrays are empty', () => {
    const strategy = new OfficialPredictedMatchesStrategy([], [])
    expect(strategy.getMatches()).toEqual([])
  })

  it('returns only finished official matches when predictedMatches is omitted', () => {
    const m1 = finished('m1', 1)
    const m2 = unfinished('m2', 2)

    const strategy = new OfficialPredictedMatchesStrategy([m1, m2])
    const result = strategy.getMatches()

    expect(result).toEqual([m1])
  })

  it('returns empty array when official matches are all unfinished and no predicted matches', () => {
    const strategy = new OfficialPredictedMatchesStrategy([unfinished('m1', 1)])
    expect(strategy.getMatches()).toEqual([])
  })
})
