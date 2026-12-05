import { Hono } from 'hono'
import { cors } from 'hono/cors'
import type { Env } from './env'
import { teams } from './routes/teams.route'
import { matches } from './routes/matches.route'
import { standings } from './routes/standings.route'
import { season } from './routes/season.route'
import { predictions } from './routes/predictions.route'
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

app.get('/api/active-season', async c => {
  const db = createDb(c.env.DATABASE_URL)
  const repo = new SeasonRepository(db)
  const activeSeason = await repo.findActiveSeason()
  return c.json({ season: activeSeason })
})

app.post('/api/sync-results', async c => {
  const db = createDb(c.env.DATABASE_URL)
  const repo = new SeasonRepository(db)
  const activeSeason = await repo.findActiveSeason()
  const logs = await syncMatchResults(db, activeSeason)
  return c.json({ logs })
})

app.post('/api/seed-season', async c => {
  const db = createDb(c.env.DATABASE_URL)
  const body = await c.req.json<{ season?: number }>().catch(() => ({ season: undefined }))
  const year = body.season ?? new Date().getFullYear()
  const logs = await seedSeason(db, year)
  return c.json({ logs })
})

app.post('/api/rotate-clubs', async c => {
  const db = createDb(c.env.DATABASE_URL)
  const repo = new SeasonRepository(db)
  const body = await c.req.json<{ season?: number }>().catch(() => ({ season: undefined }))
  const previousSeason = body.season ?? (await repo.findActiveSeason())
  const logs = await rotateClubs(db, previousSeason)
  return c.json({ logs })
})

app.post('/api/prepare-season', async c => {
  const db = createDb(c.env.DATABASE_URL)
  const repo = new SeasonRepository(db)
  const body = await c.req.json<{ season?: number }>().catch(() => ({ season: undefined }))
  const newYear = body.season ?? new Date().getFullYear()
  const previousYear = newYear - 1

  const allLogs: string[] = [`--- Preparing season ${newYear} ---`]

  const rotateLogs = await rotateClubs(db, previousYear)
  allLogs.push(...rotateLogs)

  const seedLogs = await seedSeason(db, newYear)
  allLogs.push(...seedLogs)

  return c.json({ logs: allLogs })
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
