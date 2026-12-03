import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Match } from '../entities/Match'
import { Team } from '../entities/Team'

const home = new Team('home', 'Home', '')
const away = new Team('away', 'Away', '')

const makeMatch = (overrides: { date?: Date; homeGoals?: number; awayGoals?: number } = {}) =>
  new Match(
    'match',
    2026,
    home,
    away,
    13,
    overrides.date,
    undefined,
    overrides.homeGoals,
    overrides.awayGoals
  )

describe('Match', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 6, 15, 12))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('is finished only when both scores are set', () => {
    expect(makeMatch({ homeGoals: 2, awayGoals: 0 }).isFinished).toBe(true)
    expect(makeMatch({ homeGoals: 0, awayGoals: 0 }).isFinished).toBe(true)
    expect(makeMatch({ homeGoals: 1 }).isFinished).toBe(false)
    expect(makeMatch().isFinished).toBe(false)
  })

  it('is postponed when it has no date', () => {
    expect(makeMatch().isPostponed).toBe(true)
    expect(makeMatch({ date: new Date(2026, 6, 16) }).isPostponed).toBe(false)
  })

  it('detects matches in the current week', () => {
    expect(makeMatch({ date: new Date(2026, 6, 17, 16) }).isThisWeek).toBe(true)
    expect(makeMatch({ date: new Date(2026, 6, 25, 16) }).isThisWeek).toBe(false)
    expect(makeMatch().isThisWeek).toBe(false)
  })

  it('exposes a status matching the score state', () => {
    expect(makeMatch({ homeGoals: 1, awayGoals: 1 }).status.label).toBe('Finalizada')
    expect(makeMatch().status.label).toBe('Não iniciada')
  })
})
