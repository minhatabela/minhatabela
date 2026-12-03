import { Hono } from 'hono'
import type { Env } from '../env'
import { createDb } from '../db/client'
import { TeamRepository } from '../repositories/team.repository'

const teams = new Hono<{ Bindings: Env }>()

teams.get('/', async c => {
  const db = createDb(c.env.DATABASE_URL)
  const repo = new TeamRepository(db)
  const result = await repo.findActive()
  return c.json(result)
})

export { teams }
