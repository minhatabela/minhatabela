import type { Match } from '../entities/Match'
import { TurnReturnEnum } from '../enums/TurnReturn.enum'

export class TurnReturnMatchesFactory {
  static make(matches: Match[], turnReturn: TurnReturnEnum): Match[] {
    switch (turnReturn) {
      case TurnReturnEnum.TURN:
        return matches.filter(match => (match.round || 0) <= 19)
      case TurnReturnEnum.RETURN:
        return matches.filter(match => (match.round || 0) >= 20)
      default:
        return matches
    }
  }
}
