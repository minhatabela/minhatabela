import { Hono } from 'hono'
import { cors } from 'hono/cors'
import type { Env } from './env'
import { teams } from './routes/teams.route'
import { matches } from './routes/matches.route'
import { standings } from './routes/standings.route'
import { season } from './routes/season.route'
import { predictions } from './routes/predictions.route'

const app = new Hono<{ Bindings: Env }>()

app.use(
  '*',
  cors({
    origin: ['https://minhatabela.com', 'http://localhost:3000'],
    allowMethods: ['GET', 'PUT', 'DELETE', 'OPTIONS'],
    allowHeaders: ['Content-Type', 'Authorization']
  })
)

app.route('/api/teams', teams)
app.route('/api/matches', matches)
app.route('/api/standings', standings)
app.route('/api/season', season)
app.route('/api/predictions', predictions)

app.get('/health', c => c.json({ status: 'ok' }))

export default {
  fetch: app.fetch,

  async scheduled(event: ScheduledEvent, _env: Env) {
    console.log(`Scheduled event triggered: ${event.cron}`)
  }
}
