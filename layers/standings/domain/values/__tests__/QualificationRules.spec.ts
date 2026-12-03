import { describe, expect, it } from 'vitest'
import { QualificationRules } from '../QualificationRules'

const baseProps = {
  libertadoresGroupSlots: 4,
  libertadoresPreliminarySlots: 1,
  cupGroupSlots: 1,
  cupPreliminarySlots: 1,
  sudamericanaSlots: 6,
  relegationSlots: 4,
}

describe('QualificationRules', () => {
  it('accepts valid rules when slots sum to 20 or less', () => {
    expect(() => new QualificationRules(baseProps)).not.toThrow()
  })

  it('accepts valid rules when slots sum to less than 20', () => {
    expect(
      () =>
        new QualificationRules({
          libertadoresGroupSlots: 2,
          libertadoresPreliminarySlots: 1,
          cupGroupSlots: 1,
          cupPreliminarySlots: 1,
          sudamericanaSlots: 2,
          relegationSlots: 2,
        })
    ).not.toThrow()
  })

  it('throws when slots sum exceeds 20', () => {
    expect(
      () =>
        new QualificationRules({
          libertadoresGroupSlots: 5,
          libertadoresPreliminarySlots: 2,
          cupGroupSlots: 2,
          cupPreliminarySlots: 2,
          sudamericanaSlots: 6,
          relegationSlots: 4,
        })
    ).toThrow()
  })

  it('throws when any slot is negative', () => {
    expect(
      () =>
        new QualificationRules({
          ...baseProps,
          sudamericanaSlots: -1,
        })
    ).toThrow()
  })

  it('throws when any slot is a non-integer', () => {
    expect(
      () =>
        new QualificationRules({
          ...baseProps,
          libertadoresGroupSlots: 1.5,
        })
    ).toThrow()
  })
})
