import type { QualifierKindEnum } from '../enums/QualifierKind.enum'

export interface Qualifier {
  teamId: string
  kind: QualifierKindEnum
}
