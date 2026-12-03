import { describe, expect, it } from 'vitest'
import { Position } from '../Position'

describe('Position', () => {
  it('accepts valid positions from 1 to 20', () => {
    expect(() => new Position(1)).not.toThrow()
    expect(() => new Position(10)).not.toThrow()
    expect(() => new Position(20)).not.toThrow()
    expect(new Position(5)._value).toBe(5)
  })

  it('throws for position 0', () => {
    expect(() => new Position(0)).toThrow()
  })

  it('throws for negative positions', () => {
    expect(() => new Position(-1)).toThrow()
  })

  it('throws for position 21', () => {
    expect(() => new Position(21)).toThrow()
  })

  it('throws for positions above 21', () => {
    expect(() => new Position(25)).toThrow()
  })
})
