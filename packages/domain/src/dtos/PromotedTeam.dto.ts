import type { Team } from '../entities/Team'
import type { PromotionRouteEnum } from '../enums/PromotionRoute.enum'

export interface PromotedTeam {
  team: Team
  divisionPosition: number
  route: PromotionRouteEnum
}
