import type { IValidator } from '~~/layers/shared/ports/IValidatable.interface'
import type { QualificationRulesProps } from '../values/QualificationRules'

const MAX_TEAMS = 20

export class QualificationRulesValidator implements IValidator<QualificationRulesProps> {
  isValid(value: QualificationRulesProps): boolean {
    const allValid = Object.values(value).every(slot => Number.isInteger(slot) && slot >= 0)
    const tableSlots =
      value.libertadoresGroupSlots +
      value.libertadoresPreliminarySlots +
      value.cupGroupSlots +
      value.cupPreliminarySlots +
      value.sudamericanaSlots +
      value.relegationSlots

    return allValid && tableSlots <= MAX_TEAMS
  }
}
