import { StandingPositionColorEnum } from '../enums/StandingsPositionColor.enum'
import type { Position } from '../values/Position'
import type { QualificationRules } from '../values/QualificationRules'

export class PositionColorFactory {
  static make(
    position: Position,
    rules: QualificationRules | null,
    totalTeams: number
  ): StandingPositionColorEnum {
    if (!rules) return StandingPositionColorEnum.NEUTRAL

    const value = position._value

    if (value <= rules.lastLibertadoresGroupPosition) return StandingPositionColorEnum.LIBERTADORES
    if (value <= rules.lastLibertadoresPosition) return StandingPositionColorEnum.PRE_LIBERTADORES
    if (value >= rules.firstRelegationPosition(totalTeams))
      return StandingPositionColorEnum.RELEGATION
    if (value <= rules.lastSudamericanaPosition) return StandingPositionColorEnum.SUDAMERICANA
    return StandingPositionColorEnum.NEUTRAL
  }
}
