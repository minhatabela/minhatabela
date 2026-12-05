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

app.post('/api/sync-results', async c => {
  const db = createDb(c.env.DATABASE_URL)
  const seasonNum = Number(c.env.SEASON)
  const logs = await syncMatchResults(db, seasonNum)
  return c.json({ logs })
})

app.get('/health', c => c.json({ status: 'ok' }))

export default {
  fetch: app.fetch,

  async scheduled(_event: ScheduledEvent, env: Env) {
    const db = createDb(env.DATABASE_URL)
    const seasonNum = Number(env.SEASON)
    const logs = await syncMatchResults(db, seasonNum)
    console.log(logs.join('\n'))
  }
}
