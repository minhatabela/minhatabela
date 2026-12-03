import type { StandingPositionColorEnum } from '../enums/StandingPositionColor.enum'

export interface QualificationZone {
  color: StandingPositionColorEnum
  title: string | undefined
  details: string[]
  highlighted: boolean
}
