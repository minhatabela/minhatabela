import { describe, expect, it } from 'vitest'
import { Vanue } from '../Vanue'

describe('Vanue', () => {
  it('returns name from getValue when name is set', () => {
    const vanue = new Vanue('1', 'Allianz Parque')
    expect(vanue.getValue).toBe('Allianz Parque')
  })

  it('returns "A definir" from getValue when name is an empty string', () => {
    const vanue = new Vanue('2', '')
    expect(vanue.getValue).toBe('A definir')
  })

  it('exposes id and name as constructor values', () => {
    const vanue = new Vanue('3', 'Maracanã')
    expect(vanue.id).toBe('3')
    expect(vanue.name).toBe('Maracanã')
  })
})
