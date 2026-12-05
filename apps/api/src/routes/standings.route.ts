import { Hono } from 'hono'
import {
  StandingsComputer,
  QualificationZonesService,
  HomeAwayEnum,
  TurnReturnEnum
} from '@minhatabela/domain'
import type { Env } from '../env'
import { createDb } from '../db/client'
import { MatchRepository } from '../repositories/match.repository'
import { TeamRepository } from '../repositories/team.repository'
import { QualificationRepository } from '../repositories/qualification.repository'
import { SeasonRepository } from '../repositories/season.repository'

const standings = new Hono<{ Bindings: Env }>()

standings.get('/', async c => {
  const db = createDb(c.env.DATABASE_URL)
  const season =
    Number(c.req.query('season') || '') || (await new SeasonRepository(db).findActiveSeason())
  const homeAway = (c.req.query('homeAway') as keyof typeof HomeAwayEnum) ?? 'ALL'
  const turnReturn = (c.req.query('turnReturn') as keyof typeof TurnReturnEnum) ?? 'BOTH'
  const peakRound = c.req.query('peakRound') ? Number(c.req.query('peakRound')) : undefined

  const matchRepo = new MatchRepository(db)
  const teamRepo = new TeamRepository(db)
  const qualRepo = new QualificationRepository(db)

  const [allMatches, teams, rules, qualifiers] = await Promise.all([
    matchRepo.findBySeason(season),
    teamRepo.findActive(),
    qualRepo.findRulesBySeason(season),
    qualRepo.findQualifiersBySeason(season)
  ])

  const filters = {
    homeAway: HomeAwayEnum[homeAway] ?? HomeAwayEnum.ALL,
    turnReturn: TurnReturnEnum[turnReturn] ?? TurnReturnEnum.BOTH,
    peakRound
  }

  const standingsResult = new StandingsComputer(allMatches, teams, filters).compute()

  const zones = QualificationZonesService.compute(
    standingsResult.map(s => ({ teamId: s.teamId, team: s.team })),
    rules,
    qualifiers
  )

  return c.json({ standings: standingsResult, zones })
})

export { standings }
