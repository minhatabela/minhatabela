import { Validatable } from '../helpers/Validatable.abstract'
import { QualificationRulesValidator } from '../validators/QualificationRulesValidator'

export interface QualificationRulesProps {
  libertadoresGroupSlots: number
  libertadoresPreliminarySlots: number
  cupGroupSlots: number
  cupPreliminarySlots: number
  sudamericanaSlots: number
  relegationSlots: number
}

export class QualificationRules extends Validatable<QualificationRulesProps> {
  constructor(override readonly value: QualificationRulesProps) {
    super(value, new QualificationRulesValidator())
  }
}
