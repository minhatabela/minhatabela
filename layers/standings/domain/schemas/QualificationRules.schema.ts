import z from 'zod'
import { QualificationRules } from '../values/QualificationRules'
import { QualifierKindEnum } from '../enums/QualifierKind.enum'

export const QualificationRulesSchema = z
  .object({
    season: z.number(),
    libertadores_group_slots: z.number(),
    libertadores_preliminary_slots: z.number(),
    cup_group_slots: z.number(),
    cup_preliminary_slots: z.number(),
    sudamericana_slots: z.number(),
    relegation_slots: z.number()
  })
  .transform(
    data =>
      new QualificationRules({
        libertadoresGroupSlots: data.libertadores_group_slots,
        libertadoresPreliminarySlots: data.libertadores_preliminary_slots,
        cupGroupSlots: data.cup_group_slots,
        cupPreliminarySlots: data.cup_preliminary_slots,
        sudamericanaSlots: data.sudamericana_slots,
        relegationSlots: data.relegation_slots
      })
  )

export const QualifierSchema = z
  .object({
    team: z.uuid(),
    kind: z.enum(QualifierKindEnum)
  })
  .transform(data => ({ teamId: data.team, kind: data.kind }))

export const SeasonQualificationSchema = z.object({
  rules: QualificationRulesSchema.nullable(),
  qualifiers: QualifierSchema.array()
})
