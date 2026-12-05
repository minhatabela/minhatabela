import { Hono } from 'hono'
import { cors } from 'hono/cors'
import type { Env } from './env'
import { teams } from './routes/teams.route'
import { matches } from './routes/matches.route'
import { standings } from './routes/standings.route'
import { season } from './routes/season.route'
import { predictions } from './routes/predictions.route'
import { scheduleStrength } from './routes/schedule-strength.route'
import { createDb } from './db/client'
import { syncMatchResults } from './workers/sync-results'
import { seedSeason } from './workers/seed-season'
import { rotateClubs } from './workers/rotate-clubs'
import { SeasonRepository } from './repositories/season.repository'

const app = new Hono<{ Bindings: Env }>()

app.use(
  '*',
  cors({
    origin: ['https://minhatabela.com', 'http://localhost:3000', 'http://localhost:5173'],
    allowMethods: ['GET', 'PUT', 'DELETE', 'POST', 'OPTIONS'],
    allowHeaders: ['Content-Type', 'Authorization']
  })
)

app.route('/api/teams', teams)
app.route('/api/matches', matches)
app.route('/api/standings', standings)
app.route('/api/season', season)
app.route('/api/predictions', predictions)
app.route('/api/schedule-strength', scheduleStrength)

app.get('/api/active-season', async c => {
  const db = createDb(c.env.DATABASE_URL)
  const repo = new SeasonRepository(db)
  const activeSeason = await repo.findActiveSeason()
  return c.json({ season: activeSeason })
})

app.post('/api/prepare-season', async c => {
  const secret = c.req.header('Authorization')?.replace('Bearer ', '')
  if (!c.env.ADMIN_SECRET || secret !== c.env.ADMIN_SECRET) {
    return c.json({ error: 'Unauthorized' }, 401)
  }

  const db = createDb(c.env.DATABASE_URL)
  const body = await c.req.json<{ season?: number }>().catch(() => ({ season: undefined }))
  const newYear = body.season ?? new Date().getFullYear()
  const previousYear = newYear - 1

  const logs: string[] = [`--- Preparing season ${newYear} ---`]
  logs.push(...(await rotateClubs(db, previousYear)))
  logs.push(...(await seedSeason(db, newYear)))

  return c.json({ logs })
})

app.get('/health', c => c.json({ status: 'ok' }))

export default {
  fetch: app.fetch,

  async scheduled(event: ScheduledEvent, env: Env) {
    const db = createDb(env.DATABASE_URL)
    const repo = new SeasonRepository(db)

    if (event.cron === '0 0 1 1 *') {
      const year = new Date().getFullYear()
      const previousYear = year - 1

      const rotateLogs = await rotateClubs(db, previousYear)
      console.log('[rotate]', rotateLogs.join('\n'))

      const seedLogs = await seedSeason(db, year)
      console.log('[seed]', seedLogs.join('\n'))
      return
    }

    const activeSeason = await repo.findActiveSeason()
    const logs = await syncMatchResults(db, activeSeason)
    console.log('[sync]', logs.join('\n'))
  }
}
