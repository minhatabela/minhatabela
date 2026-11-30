import { Validatable } from '~~/layers/shared/helpers/Validatable.abstract'
import { QualificationRulesValidator } from '../validators/QualificationRules.validator'

export interface QualificationRulesProps {
  /** Vagas de fase de grupos da Libertadores pela tabela (regra base, sem repasses) */
  libertadoresGroupSlots: number
  /** Vagas de fase preliminar da Libertadores pela tabela (regra base, sem repasses) */
  libertadoresPreliminarySlots: number
  /** Vagas de fase de grupos da Copa do Brasil (campeão) */
  cupGroupSlots: number
  /** Vagas de fase preliminar da Copa do Brasil (vice) */
  cupPreliminarySlots: number
  sudamericanaSlots: number
  relegationSlots: number
}

/**
 * Regra base de classificação da temporada, vinda da tabela season_qualification.
 * Os repasses (Copa do Brasil, títulos continentais, finalista rebaixado) são
 * calculados pelo QualificationZonesService a partir da classificação.
 */
export class QualificationRules extends Validatable<QualificationRulesProps> {
  constructor(override readonly value: QualificationRulesProps) {
    super(value, new QualificationRulesValidator())
  }
}
