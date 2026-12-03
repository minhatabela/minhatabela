import { Hono } from 'hono'
import type { Env } from '../env'
import { createDb } from '../db/client'
import { MatchRepository } from '../repositories/match.repository'

const matches = new Hono<{ Bindings: Env }>()

matches.get('/', async c => {
  const db = createDb(c.env.DATABASE_URL)
  const repo = new MatchRepository(db)
  const season = Number(c.req.query('season') ?? c.env.SEASON)
  const round = c.req.query('round')

  const result = round
    ? await repo.findBySeasonAndRound(season, Number(round))
    : await repo.findBySeason(season)

  return c.json(result)
})

export { matches }
