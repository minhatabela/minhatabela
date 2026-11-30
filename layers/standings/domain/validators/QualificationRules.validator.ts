import type { IValidator } from '~~/layers/shared/ports/IValidatable.interface'
import type { QualificationRulesProps } from '../values/QualificationRules'

const MAX_TEAMS = 20

export class QualificationRulesValidator implements IValidator<QualificationRulesProps> {
  isValid(value: QualificationRulesProps): boolean {
    const slots = Object.values(value)
    const allValid = slots.every(slot => Number.isInteger(slot) && slot >= 0)
    const total = slots.reduce((sum, slot) => sum + slot, 0)

    return allValid && total <= MAX_TEAMS
  }
}
