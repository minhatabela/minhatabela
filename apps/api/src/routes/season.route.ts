import { Hono } from 'hono'
import {
  StandingsComputer,
  QualificationZonesService,
  SeasonSummaryService,
  HomeAwayEnum,
  TurnReturnEnum
} from '@minhatabela/domain'
import type { Env } from '../env'
import { createDb } from '../db/client'
import { MatchRepository } from '../repositories/match.repository'
import { TeamRepository } from '../repositories/team.repository'
import { QualificationRepository } from '../repositories/qualification.repository'
import { PromotionRepository } from '../repositories/promotion.repository'
import { SeasonRepository } from '../repositories/season.repository'

const season = new Hono<{ Bindings: Env }>()

season.get('/summary', async c => {
  const db = createDb(c.env.DATABASE_URL)
  const seasonNum =
    Number(c.req.query('season') || '') || (await new SeasonRepository(db).findActiveSeason())

  const matchRepo = new MatchRepository(db)
  const teamRepo = new TeamRepository(db)
  const qualRepo = new QualificationRepository(db)
  const promoRepo = new PromotionRepository(db)

  const [allMatches, teams, rules, qualifiers, promoted] = await Promise.all([
    matchRepo.findBySeason(seasonNum),
    teamRepo.findActive(),
    qualRepo.findRulesBySeason(seasonNum),
    qualRepo.findQualifiersBySeason(seasonNum),
    promoRepo.findBySeason(seasonNum)
  ])

  const defaultFilters = {
    homeAway: HomeAwayEnum.ALL,
    turnReturn: TurnReturnEnum.BOTH,
    peakRound: undefined
  }

  const standingsResult = new StandingsComputer(allMatches, teams, defaultFilters).compute()

  const zones = QualificationZonesService.compute(
    standingsResult.map(s => ({ teamId: s.teamId, team: s.team })),
    rules,
    qualifiers
  )

  const summary = SeasonSummaryService.compute({
    standings: standingsResult,
    zones,
    matches: allMatches,
    promoted,
    relegationSlots: rules?.value.relegationSlots ?? 4
  })

  return c.json(summary)
})

export { season }
