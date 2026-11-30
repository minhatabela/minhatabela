import type { StandingPositionColorEnum } from '../enums/StandingsPositionColor.enum'

export type QualificationZone = {
  color: StandingPositionColorEnum
  title: string | null
  details: string[]
  highlighted: boolean
}
