import { describe, expect, it } from 'vitest'
import { Match } from '~~/layers/shared/entities/Match'
import { Team } from '~~/layers/shared/entities/Team'
import { PeakRoundMatchesFactory } from '../PeakRoundMatches.factory'

const home = new Team('h', 'Home', 'h.png')
const away = new Team('a', 'Away', 'a.png')

const makeMatch = (id: string, round: number) => new Match(id, 2025, home, away, round)

const round5 = makeMatch('r5', 5)
const round10 = makeMatch('r10', 10)
const round15 = makeMatch('r15', 15)
const round20 = makeMatch('r20', 20)
const noRound = new Match('no-round', 2025, home, away)

const allMatches = [round5, round10, round15, round20, noRound]

describe('PeakRoundMatchesFactory', () => {
  it('returns all matches when peakRound is undefined', () => {
    const result = PeakRoundMatchesFactory.make(allMatches)
    expect(result).toEqual(allMatches)
  })

  it('returns all matches when peakRound is 0 (falsy)', () => {
    const result = PeakRoundMatchesFactory.make(allMatches, 0)
    expect(result).toEqual(allMatches)
  })

  it('filters matches with round <= peakRound', () => {
    const result = PeakRoundMatchesFactory.make(allMatches, 10)
    expect(result).toContain(round5)
    expect(result).toContain(round10)
    expect(result).not.toContain(round15)
    expect(result).not.toContain(round20)
  })

  it('includes match with no round (defaults to 0) when peakRound is set', () => {
    const result = PeakRoundMatchesFactory.make(allMatches, 10)
    expect(result).toContain(noRound)
  })

  it('returns only the exact round when peakRound matches a single round', () => {
    const result = PeakRoundMatchesFactory.make([round5, round10, round15], 5)
    expect(result).toEqual([round5])
  })

  it('returns empty array when no matches fall within peakRound', () => {
    const result = PeakRoundMatchesFactory.make([round10, round15, round20], 5)
    expect(result).toEqual([])
  })

  it('returns all matches when peakRound exceeds the highest round', () => {
    const result = PeakRoundMatchesFactory.make(allMatches, 38)
    expect(result).toContain(round5)
    expect(result).toContain(round10)
    expect(result).toContain(round15)
    expect(result).toContain(round20)
  })
})
