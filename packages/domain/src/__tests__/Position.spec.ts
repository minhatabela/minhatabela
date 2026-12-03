import { describe, expect, it } from 'vitest'
import { Position } from '../values/Position'

describe('Position', () => {
  it('accepts valid positions 1 through 20', () => {
    expect(new Position(1).value).toBe(1)
    expect(new Position(10).value).toBe(10)
    expect(new Position(20).value).toBe(20)
  })

  it('throws for position 0', () => {
    expect(() => new Position(0)).toThrow()
  })

  it('throws for negative position', () => {
    expect(() => new Position(-1)).toThrow()
  })

  it('throws for position above 20', () => {
    expect(() => new Position(21)).toThrow()
    expect(() => new Position(25)).toThrow()
  })
})
