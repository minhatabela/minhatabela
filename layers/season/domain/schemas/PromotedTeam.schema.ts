import z from 'zod'
import { TeamSchema } from '~~/layers/shared/schemas/Team.schema'
import { PromotionRouteEnum } from '../enums/PromotionRoute.enum'
import type { PromotedTeam } from '../dtos/PromotedTeam.dto'

export const PromotedTeamSchema = z
  .object({
    division_position: z.number(),
    route: z.enum(PromotionRouteEnum),
    team: TeamSchema
  })
  .transform(
    (data): PromotedTeam => ({
      team: data.team,
      divisionPosition: data.division_position,
      route: data.route
    })
  )
