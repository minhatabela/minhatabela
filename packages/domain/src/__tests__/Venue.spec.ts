import { describe, expect, it } from 'vitest'
import { Venue } from '../entities/Venue'

describe('Venue', () => {
  it('returns the name as displayName when set', () => {
    const venue = new Venue('1', 'Maracanã')
    expect(venue.displayName).toBe('Maracanã')
  })

  it('returns A definir when name is empty', () => {
    const venue = new Venue('1', '')
    expect(venue.displayName).toBe('A definir')
  })

  it('exposes id and name', () => {
    const venue = new Venue('abc', 'Arena')
    expect(venue.id).toBe('abc')
    expect(venue.name).toBe('Arena')
  })
})
