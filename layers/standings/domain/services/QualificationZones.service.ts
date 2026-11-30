import type { Qualifier } from '../dtos/Qualifier.dto'
import type { QualificationZone } from '../dtos/QualificationZone.dto'
import { QualifierKindEnum } from '../enums/QualifierKind.enum'
import { StandingPositionColorEnum } from '../enums/StandingsPositionColor.enum'
import type { QualificationRules } from '../values/QualificationRules'

type Phase = 'groups' | 'preliminary'

export type ZoneTeam = {
  teamId: string
  team: string
}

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

const KIND_LABEL: Record<QualifierKindEnum, string> = {
  [QualifierKindEnum.LIBERTADORES_CHAMPION]: 'campeão da Libertadores',
  [QualifierKindEnum.SUDAMERICANA_CHAMPION]: 'campeão da Sul-Americana',
  [QualifierKindEnum.CUP_CHAMPION]: 'campeão da Copa do Brasil',
  [QualifierKindEnum.CUP_RUNNER_UP]: 'vice da Copa do Brasil',
  [QualifierKindEnum.CUP_FINALIST]: 'finalista da Copa do Brasil'
}

const PHASE_TITLE: Record<Phase, string> = {
  groups: 'Libertadores · fase de grupos',
  preliminary: 'Libertadores · fase preliminar'
}

const TABLE_POSITION_REASON = 'Classificado pela posição na tabela.'

const NEUTRAL_ZONE: QualificationZone = {
  color: StandingPositionColorEnum.NEUTRAL,
  title: null,
  details: [],
  highlighted: false
}

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)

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
    teams: ZoneTeam[],
    rules: QualificationRules | null,
    qualifiers: Qualifier[]
  ): QualificationZone[] {
    if (!rules) return teams.map(() => NEUTRAL_ZONE)

    const teamIds = teams.map(({ teamId }) => teamId)
    const nameOf = (teamId: string) => teams.find(t => t.teamId === teamId)?.team ?? teamId

    const slots = rules.value
    const relegated = new Set(teamIds.slice(teamIds.length - slots.relegationSlots))
    const libertadores = new Map<string, Phase>()
    const details = new Map<string, string[]>(teamIds.map(id => [id, []]))
    const addDetail = (teamId: string, text: string) => details.get(teamId)?.push(text)

    const openedSlots: string[] = []

    for (const qualifier of qualifiers) {
      if (!CONTINENTAL_CHAMPIONS.includes(qualifier.kind)) continue
      libertadores.set(qualifier.teamId, 'groups')
      addDetail(
        qualifier.teamId,
        `${capitalize(KIND_LABEL[qualifier.kind])}: vaga própria, independente da posição na tabela.`
      )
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

    const lastBaseIndex = teamIds.indexOf(tableQualified.at(-1) ?? '')
    qualifiers
      .filter(q => CONTINENTAL_CHAMPIONS.includes(q.kind))
      .filter(q => {
        const index = teamIds.indexOf(q.teamId)
        return index !== -1 && index <= lastBaseIndex
      })
      .forEach(q =>
        openedSlots.push(
          `${nameOf(q.teamId)} é ${KIND_LABEL[q.kind]} e entrou por vaga própria, liberando a dele na tabela`
        )
      )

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

    for (const { teamId, kind } of cupCandidates) {
      if (!cupPool.length) break
      const label = KIND_LABEL[kind]

      if (relegated.has(teamId)) {
        addDetail(
          teamId,
          `${capitalize(label)}, mas perde a vaga na Libertadores por estar na zona de rebaixamento. A vaga desce para a tabela.`
        )
        openedSlots.push(
          `${nameOf(teamId)} (${label}) está na zona de rebaixamento e perdeu a vaga`
        )
        continue
      }

      if (libertadores.has(teamId)) {
        addDetail(
          teamId,
          `Também ${label}; como já está classificado, a vaga da Copa desce para a tabela.`
        )
        openedSlots.push(`${nameOf(teamId)} (${label}) já está classificado por outro caminho`)
        continue
      }

      const phase = cupPool.shift()!
      libertadores.set(teamId, phase)

      if (kind === QualifierKindEnum.CUP_FINALIST)
        addDetail(
          teamId,
          'Finalista da Copa do Brasil: fase de grupos se for campeão, fase preliminar se for vice.'
        )
      else if (kind === QualifierKindEnum.CUP_RUNNER_UP && phase === 'groups')
        addDetail(
          teamId,
          'Vice da Copa do Brasil: herdou a vaga de grupos porque o campeão já está classificado.'
        )
      else addDetail(teamId, `${capitalize(label)}: vaga garantida pela Copa.`)
    }

    // Vagas da Copa que sobraram descem para a tabela, mantendo a fase de origem
    const tableGroupSlots =
      slots.libertadoresGroupSlots + cupPool.filter(p => p === 'groups').length
    for (let i = 0; i < cupPool.length; i++) nextFromTable()

    tableQualified.forEach((teamId, index) => {
      libertadores.set(teamId, index < tableGroupSlots ? 'groups' : 'preliminary')

      if (teamIds.indexOf(teamId) >= baseTableSlots && openedSlots.length)
        addDetail(
          teamId,
          `Vaga extra aberta na tabela: ${openedSlots.join('; ')}. Se isso mudar, a vaga deixa de existir.`
        )
      else addDetail(teamId, TABLE_POSITION_REASON)
    })

    const sudamericana = new Set(
      teamIds
        .filter(id => !libertadores.has(id) && !relegated.has(id))
        .slice(0, slots.sudamericanaSlots)
    )

    return teamIds.map(teamId => {
      const phase = libertadores.get(teamId)
      const teamDetails = details.get(teamId) ?? []
      const zone = (color: StandingPositionColorEnum, title: string): QualificationZone => ({
        color,
        title,
        details: teamDetails,
        highlighted: teamDetails.some(detail => detail !== TABLE_POSITION_REASON)
      })

      if (phase === 'groups')
        return zone(StandingPositionColorEnum.LIBERTADORES, PHASE_TITLE.groups)
      if (phase === 'preliminary')
        return zone(StandingPositionColorEnum.PRE_LIBERTADORES, PHASE_TITLE.preliminary)
      if (relegated.has(teamId))
        return zone(StandingPositionColorEnum.RELEGATION, 'Rebaixamento para a Série B')
      if (sudamericana.has(teamId))
        return zone(StandingPositionColorEnum.SUDAMERICANA, 'Copa Sul-Americana')
      return NEUTRAL_ZONE
    })
  }
}
