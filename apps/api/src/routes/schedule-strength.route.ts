import { Hono } from 'hono'
import {
  StandingsComputer,
  ScheduleStrengthService,
  HomeAwayEnum,
  TurnReturnEnum
} from '@minhatabela/domain'
import type { Env } from '../env'
import { createDb } from '../db/client'
import { MatchRepository } from '../repositories/match.repository'
import { TeamRepository } from '../repositories/team.repository'
import { SeasonRepository } from '../repositories/season.repository'

const scheduleStrength = new Hono<{ Bindings: Env }>()

scheduleStrength.get('/', async c => {
  const db = createDb(c.env.DATABASE_URL)
  const season =
    Number(c.req.query('season') || '') || (await new SeasonRepository(db).findActiveSeason())

  const matchRepo = new MatchRepository(db)
  const teamRepo = new TeamRepository(db)

  const [allMatches, teams] = await Promise.all([
    matchRepo.findBySeason(season),
    teamRepo.findActive()
  ])

  const standings = new StandingsComputer(allMatches, teams, {
    homeAway: HomeAwayEnum.ALL,
    turnReturn: TurnReturnEnum.BOTH
  }).compute()

  const result = ScheduleStrengthService.compute(allMatches, standings)
  return c.json(result)
})

export { scheduleStrength }
