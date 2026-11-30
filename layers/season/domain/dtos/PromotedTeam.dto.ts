import type { Team } from '~~/layers/shared/entities/Team'
import type { PromotionRouteEnum } from '../enums/PromotionRoute.enum'

export type PromotedTeam = {
  team: Team
  divisionPosition: number
  route: PromotionRouteEnum
}
