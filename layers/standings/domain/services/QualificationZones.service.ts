import type { Qualifier } from '../dtos/Qualifier.dto'
import { QualifierKindEnum } from '../enums/QualifierKind.enum'
import { StandingPositionColorEnum } from '../enums/StandingsPositionColor.enum'
import type { QualificationRules } from '../values/QualificationRules'

type Phase = 'groups' | 'preliminary'

const CONTINENTAL_CHAMPIONS = [
  QualifierKindEnum.LIBERTADORES_CHAMPION,
  QualifierKindEnum.SUDAMERICANA_CHAMPION
]

// Ordem de prioridade nas vagas da Copa do Brasil: campeão antes do vice.
// Antes da final, os dois finalistas entram como CUP_FINALIST.
const CUP_PRIORITY = [
  QualifierKindEnum.CUP_CHAMPION,
  QualifierKindEnum.CUP_FINALIST,
  QualifierKindEnum.CUP_RUNNER_UP
]

/**
 * Calcula a zona de cada posição a partir da classificação atual, aplicando os
 * repasses de vaga da CBF:
 * - campeões da Libertadores/Sul-Americana entram por vaga própria; se estiverem
 *   na zona da tabela, a vaga deles desce;
 * - vagas da Copa do Brasil vão para o campeão (grupos) e o vice (preliminar);
 *   se o campeão já estiver classificado, o vice herda a vaga de grupos;
 * - finalista rebaixado não disputa a Libertadores e a vaga dele desce;
 * - vagas da Copa que sobram vão para os melhores colocados ainda não classificados;
 * - entre os classificados pela tabela, os mais bem colocados ficam com a fase de grupos;
 * - a Sul-Americana vai para os próximos colocados não classificados e não rebaixados.
 */
export class QualificationZonesService {
  static compute(
    teamIds: string[],
    rules: QualificationRules | null,
    qualifiers: Qualifier[]
  ): StandingPositionColorEnum[] {
    if (!rules) return teamIds.map(() => StandingPositionColorEnum.NEUTRAL)

    const slots = rules.value
    const relegated = new Set(teamIds.slice(teamIds.length - slots.relegationSlots))
    const libertadores = new Map<string, Phase>()

    for (const qualifier of qualifiers) {
      if (CONTINENTAL_CHAMPIONS.includes(qualifier.kind))
        libertadores.set(qualifier.teamId, 'groups')
    }

    // Classificados pela tabela, na ordem em que aparecem
    const tableQualified: string[] = []
    const nextFromTable = (): void => {
      const teamId = teamIds.find(
        id => !libertadores.has(id) && !tableQualified.includes(id) && !relegated.has(id)
      )
      if (teamId) tableQualified.push(teamId)
    }

    const baseTableSlots = slots.libertadoresGroupSlots + slots.libertadoresPreliminarySlots
    for (let i = 0; i < baseTableSlots; i++) nextFromTable()
    tableQualified.forEach(id => libertadores.set(id, 'groups'))

    const cupPool: Phase[] = [
      ...Array<Phase>(slots.cupGroupSlots).fill('groups'),
      ...Array<Phase>(slots.cupPreliminarySlots).fill('preliminary')
    ]

    const cupCandidates = qualifiers
      .filter(qualifier => CUP_PRIORITY.includes(qualifier.kind))
      .sort((a, b) => CUP_PRIORITY.indexOf(a.kind) - CUP_PRIORITY.indexOf(b.kind))

    // Sem finalistas definidos, as vagas da Copa ficam reservadas e não descem para a tabela
    if (!cupCandidates.length) cupPool.length = 0

    for (const { teamId } of cupCandidates) {
      if (!cupPool.length) break
      if (libertadores.has(teamId) || relegated.has(teamId)) continue
      libertadores.set(teamId, cupPool.shift()!)
    }

    // Vagas da Copa que sobraram descem para a tabela, mantendo a fase de origem
    const tableGroupSlots =
      slots.libertadoresGroupSlots + cupPool.filter(p => p === 'groups').length
    for (let i = 0; i < cupPool.length; i++) nextFromTable()

    tableQualified.forEach((teamId, index) =>
      libertadores.set(teamId, index < tableGroupSlots ? 'groups' : 'preliminary')
    )

    const sudamericana = new Set(
      teamIds
        .filter(id => !libertadores.has(id) && !relegated.has(id))
        .slice(0, slots.sudamericanaSlots)
    )

    return teamIds.map(teamId => {
      const phase = libertadores.get(teamId)
      if (phase === 'groups') return StandingPositionColorEnum.LIBERTADORES
      if (phase === 'preliminary') return StandingPositionColorEnum.PRE_LIBERTADORES
      if (relegated.has(teamId)) return StandingPositionColorEnum.RELEGATION
      if (sudamericana.has(teamId)) return StandingPositionColorEnum.SUDAMERICANA
      return StandingPositionColorEnum.NEUTRAL
    })
  }
}
