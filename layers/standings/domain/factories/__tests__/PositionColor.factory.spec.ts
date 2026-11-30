import { describe, expect, it } from 'vitest'
import { PositionColorFactory } from '../PositionColor.factory'
import { Position } from '../../values/Position'
import { QualificationRules } from '../../values/QualificationRules'
import { StandingPositionColorEnum } from '../../enums/StandingsPositionColor.enum'

const colorsFor = (rules: QualificationRules | null, total = 20) =>
  Array.from({ length: total }, (_, i) =>
    PositionColorFactory.make(new Position(i + 1), rules, total)
  )

const { LIBERTADORES, PRE_LIBERTADORES, SUDAMERICANA, NEUTRAL, RELEGATION } =
  StandingPositionColorEnum

describe('PositionColorFactory', () => {
  it('applies the 2026 base rule (G-4 + 1 preliminary, Sula 6-11, Z-4)', () => {
    const rules = new QualificationRules({
      libertadoresGroupSlots: 4,
      libertadoresPreliminarySlots: 1,
      sudamericanaSlots: 6,
      relegationSlots: 4
    })

    expect(colorsFor(rules)).toEqual([
      ...Array(4).fill(LIBERTADORES),
      PRE_LIBERTADORES,
      ...Array(6).fill(SUDAMERICANA),
      ...Array(5).fill(NEUTRAL),
      ...Array(4).fill(RELEGATION)
    ])
  })

  it('shifts the Sudamericana zone when Libertadores slots grow', () => {
    const rules = new QualificationRules({
      libertadoresGroupSlots: 5,
      libertadoresPreliminarySlots: 2,
      sudamericanaSlots: 6,
      relegationSlots: 4
    })

    const colors = colorsFor(rules)
    expect(colors.slice(0, 5)).toEqual(Array(5).fill(LIBERTADORES))
    expect(colors.slice(5, 7)).toEqual(Array(2).fill(PRE_LIBERTADORES))
    expect(colors.slice(7, 13)).toEqual(Array(6).fill(SUDAMERICANA))
    expect(colors.slice(13, 16)).toEqual(Array(3).fill(NEUTRAL))
  })

  it('rejects rules whose zones exceed the number of teams', () => {
    expect(
      () =>
        new QualificationRules({
          libertadoresGroupSlots: 6,
          libertadoresPreliminarySlots: 4,
          sudamericanaSlots: 8,
          relegationSlots: 4
        })
    ).toThrow()
  })

  it('returns neutral for every position when no rules are configured', () => {
    expect(colorsFor(null)).toEqual(Array(20).fill(NEUTRAL))
  })

  it('rejects rules with negative slots', () => {
    expect(
      () =>
        new QualificationRules({
          libertadoresGroupSlots: -1,
          libertadoresPreliminarySlots: 1,
          sudamericanaSlots: 6,
          relegationSlots: 4
        })
    ).toThrow()
  })
})
