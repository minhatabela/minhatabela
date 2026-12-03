import { describe, expect, it, vi } from 'vitest'
import { PredictedMatch } from '../entities/PredictedMatch'
import type { IPredictedMatchObserver } from '../entities/PredictedMatch'
import { Team } from '../entities/Team'

const home = new Team('home', 'Home', '')
const away = new Team('away', 'Away', '')

const makePredicted = (homeGoals?: number, awayGoals?: number) =>
  new PredictedMatch('p1', 2026, home, away, 1, undefined, undefined, homeGoals, awayGoals, 'pred1')

describe('PredictedMatch', () => {
  it('inherits isFinished from Match', () => {
    expect(makePredicted(1, 0).isFinished).toBe(true)
    expect(makePredicted().isFinished).toBe(false)
  })

  it('updates goals via setScore', () => {
    const pm = makePredicted()
    pm.setScore(2, 1)
    expect(pm.homeGoals).toBe(2)
    expect(pm.awayGoals).toBe(1)
  })

  it('notifies observer on setScore', () => {
    const pm = makePredicted()
    const observer: IPredictedMatchObserver = { execute: vi.fn() }
    pm.addObserver(observer)
    pm.setScore(3, 0)
    expect(observer.execute).toHaveBeenCalledWith(pm)
  })

  it('notifies multiple observers', () => {
    const pm = makePredicted()
    const obs1: IPredictedMatchObserver = { execute: vi.fn() }
    const obs2: IPredictedMatchObserver = { execute: vi.fn() }
    pm.addObserver(obs1)
    pm.addObserver(obs2)
    pm.setScore(1, 1)
    expect(obs1.execute).toHaveBeenCalledOnce()
    expect(obs2.execute).toHaveBeenCalledOnce()
  })

  it('stores predictedMatchId', () => {
    expect(makePredicted().predictedMatchId).toBe('pred1')
  })
})
