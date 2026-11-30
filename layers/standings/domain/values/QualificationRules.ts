import { Validatable } from '~~/layers/shared/helpers/Validatable.abstract'
import { QualificationRulesValidator } from '../validators/QualificationRules.validator'

export interface QualificationRulesProps {
  libertadoresGroupSlots: number
  libertadoresPreliminarySlots: number
  sudamericanaSlots: number
  relegationSlots: number
}

/**
 * Faixas da tabela que levam a Libertadores, Sul-Americana e rebaixamento.
 * Os valores são os efetivos da temporada (já considerando vagas repassadas
 * por Copa do Brasil e títulos continentais) e vêm da tabela season_qualification.
 */
export class QualificationRules extends Validatable<QualificationRulesProps> {
  constructor(override readonly value: QualificationRulesProps) {
    super(value, new QualificationRulesValidator())
  }

  get lastLibertadoresGroupPosition(): number {
    return this.value.libertadoresGroupSlots
  }

  get lastLibertadoresPosition(): number {
    return this.lastLibertadoresGroupPosition + this.value.libertadoresPreliminarySlots
  }

  get lastSudamericanaPosition(): number {
    return this.lastLibertadoresPosition + this.value.sudamericanaSlots
  }

  firstRelegationPosition(totalTeams: number): number {
    return totalTeams - this.value.relegationSlots + 1
  }
}
