import { describe, expect, it } from 'vitest'
import { Match } from '~~/layers/shared/entities/Match'
import { Team } from '~~/layers/shared/entities/Team'
import { TurnReturnEnum } from '~~/layers/standings/application/enums/TurnReturn.enum'
import { TurnReturnMatchesFactory } from '../TurnReturnMatches.factory'

const home = new Team('h', 'Home', 'h.png')
const away = new Team('a', 'Away', 'a.png')

const makeMatch = (id: string, round: number) => new Match(id, 2025, home, away, round)

const round1 = makeMatch('r1', 1)
const round10 = makeMatch('r10', 10)
const round19 = makeMatch('r19', 19)
const round20 = makeMatch('r20', 20)
const round30 = makeMatch('r30', 30)
const round38 = makeMatch('r38', 38)
const noRound = new Match('no-round', 2025, home, away)

const allMatches = [round1, round10, round19, round20, round30, round38, noRound]

describe('TurnReturnMatchesFactory', () => {
  it('returns matches with round <= 19 for TURN', () => {
    const result = TurnReturnMatchesFactory.make(allMatches, TurnReturnEnum.TURN)
    expect(result).toContain(round1)
    expect(result).toContain(round10)
    expect(result).toContain(round19)
    expect(result).not.toContain(round20)
    expect(result).not.toContain(round30)
    expect(result).not.toContain(round38)
  })

  it('includes match with no round (defaults to 0) in TURN', () => {
    const result = TurnReturnMatchesFactory.make(allMatches, TurnReturnEnum.TURN)
    expect(result).toContain(noRound)
  })

  it('returns matches with round >= 20 for RETURN', () => {
    const result = TurnReturnMatchesFactory.make(allMatches, TurnReturnEnum.RETURN)
    expect(result).toContain(round20)
    expect(result).toContain(round30)
    expect(result).toContain(round38)
    expect(result).not.toContain(round1)
    expect(result).not.toContain(round10)
    expect(result).not.toContain(round19)
  })

  it('excludes match with no round (defaults to 0) from RETURN', () => {
    const result = TurnReturnMatchesFactory.make(allMatches, TurnReturnEnum.RETURN)
    expect(result).not.toContain(noRound)
  })

  it('returns all matches for BOTH', () => {
    const result = TurnReturnMatchesFactory.make(allMatches, TurnReturnEnum.BOTH)
    expect(result).toEqual(allMatches)
  })

  it('returns empty array when input is empty', () => {
    expect(TurnReturnMatchesFactory.make([], TurnReturnEnum.TURN)).toEqual([])
    expect(TurnReturnMatchesFactory.make([], TurnReturnEnum.RETURN)).toEqual([])
    expect(TurnReturnMatchesFactory.make([], TurnReturnEnum.BOTH)).toEqual([])
  })
})
