import type { QualifierKindEnum } from '../enums/QualifierKind.enum'

/** Clube classificado à Libertadores por fora do Brasileirão (Copa do Brasil ou título continental) */
export type Qualifier = {
  teamId: string
  kind: QualifierKindEnum
}
