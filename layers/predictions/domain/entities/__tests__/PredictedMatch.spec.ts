import { describe, expect, it, vi } from 'vitest'
import { PredictedMatch } from '../PredictedMatch'
import { Team } from '~~/layers/shared/entities/Team'

const home = new Team('home', 'Home', '')
const away = new Team('away', 'Away', '')

const makeMatch = (overrides: { homeGoals?: number; awayGoals?: number } = {}) =>
  new PredictedMatch(
    'match',
    2026,
    home,
    away,
    1,
    new Date(),
    undefined,
    overrides.homeGoals,
    overrides.awayGoals
  )

describe('PredictedMatch', () => {
  it('inherits isFinished from Match', () => {
    expect(makeMatch({ homeGoals: 2, awayGoals: 1 }).isFinished).toBe(true)
    expect(makeMatch({ homeGoals: 0, awayGoals: 0 }).isFinished).toBe(true)
    expect(makeMatch({ homeGoals: 1 }).isFinished).toBe(false)
    expect(makeMatch().isFinished).toBe(false)
  })

  it('updates goals after setScore', () => {
    const match = makeMatch()
    match.setScore(2, 1)
    expect(match.homeGoals).toBe(2)
    expect(match.awayGoals).toBe(1)
  })

  it('notifies observer after setScore', () => {
    const match = makeMatch()
    const observer = { execute: vi.fn() }
    match.addObserver(observer)
    match.setScore(1, 0)
    expect(observer.execute).toHaveBeenCalledOnce()
    expect(observer.execute).toHaveBeenCalledWith(match)
  })

  it('notifies all observers after setScore', () => {
    const match = makeMatch()
    const observer1 = { execute: vi.fn() }
    const observer2 = { execute: vi.fn() }
    match.addObserver(observer1)
    match.addObserver(observer2)
    match.setScore(0, 0)
    expect(observer1.execute).toHaveBeenCalledOnce()
    expect(observer2.execute).toHaveBeenCalledOnce()
  })

  it('notifies observers each time setScore is called', () => {
    const match = makeMatch()
    const observer = { execute: vi.fn() }
    match.addObserver(observer)
    match.setScore(1, 0)
    match.setScore(2, 1)
    expect(observer.execute).toHaveBeenCalledTimes(2)
  })

  it('stores the predictedMatchId when provided', () => {
    const match = new PredictedMatch(
      'match',
      2026,
      home,
      away,
      1,
      undefined,
      undefined,
      undefined,
      undefined,
      'pred-1'
    )
    expect(match.predictedMatchId).toBe('pred-1')
  })
})
