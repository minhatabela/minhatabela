import { describe, expect, it } from 'vitest'
import { QualificationRules } from '../values/QualificationRules'

const baseProps = {
  libertadoresGroupSlots: 4,
  libertadoresPreliminarySlots: 2,
  cupGroupSlots: 1,
  cupPreliminarySlots: 1,
  sudamericanaSlots: 6,
  relegationSlots: 4
}

describe('QualificationRules', () => {
  it('accepts valid rules summing to 18', () => {
    expect(new QualificationRules(baseProps).value).toEqual(baseProps)
  })

  it('accepts rules summing exactly to 20', () => {
    expect(() => new QualificationRules({ ...baseProps, sudamericanaSlots: 8 })).not.toThrow()
  })

  it('throws when total exceeds 20', () => {
    expect(() => new QualificationRules({ ...baseProps, sudamericanaSlots: 9 })).toThrow()
  })

  it('throws for negative slot', () => {
    expect(() => new QualificationRules({ ...baseProps, relegationSlots: -1 })).toThrow()
  })

  it('throws for non-integer slot', () => {
    expect(() => new QualificationRules({ ...baseProps, cupGroupSlots: 1.5 })).toThrow()
  })
})
