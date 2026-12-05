import { Hono } from 'hono'
import type { Env } from '../env'
import { createDb } from '../db/client'
import { PredictionRepository } from '../repositories/prediction.repository'
import { SeasonRepository } from '../repositories/season.repository'
import { authMiddleware } from '../middleware/auth.middleware'

type AuthVars = { userId: string }

const predictions = new Hono<{ Bindings: Env; Variables: AuthVars }>()

predictions.use('/*', authMiddleware)

predictions.get('/', async c => {
  const db = createDb(c.env.DATABASE_URL)
  const repo = new PredictionRepository(db)
  const season =
    Number(c.req.query('season') || '') || (await new SeasonRepository(db).findActiveSeason())
  const userId = c.get('userId')

  const result = await repo.findByUser(userId, season)
  return c.json(result)
})

predictions.put('/:matchId', async c => {
  const db = createDb(c.env.DATABASE_URL)
  const repo = new PredictionRepository(db)
  const matchId = c.req.param('matchId')
  const userId = c.get('userId')
  const season =
    Number(c.req.query('season') || '') || (await new SeasonRepository(db).findActiveSeason())
  const body = await c.req.json<{ homeGoals: number; awayGoals: number }>()

  const result = await repo.upsert({
    userId,
    matchId,
    homeGoals: body.homeGoals,
    awayGoals: body.awayGoals,
    season
  })

  return c.json(result)
})

predictions.delete('/:id', async c => {
  const db = createDb(c.env.DATABASE_URL)
  const repo = new PredictionRepository(db)
  const id = c.req.param('id')
  const userId = c.get('userId')

  await repo.deleteByIdAndUser(id, userId)
  return c.body(null, 204)
})

export { predictions }
