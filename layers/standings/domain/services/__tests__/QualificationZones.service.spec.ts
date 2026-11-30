import { describe, expect, it } from 'vitest'
import { QualificationZonesService } from '../QualificationZones.service'
import { QualificationRules } from '../../values/QualificationRules'
import { QualifierKindEnum } from '../../enums/QualifierKind.enum'
import { StandingPositionColorEnum } from '../../enums/StandingsPositionColor.enum'
import type { Qualifier } from '../../dtos/Qualifier.dto'

const { LIBERTADORES, PRE_LIBERTADORES, SUDAMERICANA, NEUTRAL, RELEGATION } =
  StandingPositionColorEnum

// Base CBF 2026: G-4 grupos + 1 preliminar pela tabela, Copa do Brasil 1 grupos + 1 preliminar
const rules2026 = new QualificationRules({
  libertadoresGroupSlots: 4,
  libertadoresPreliminarySlots: 1,
  cupGroupSlots: 1,
  cupPreliminarySlots: 1,
  sudamericanaSlots: 6,
  relegationSlots: 4
})

// Tabela fictícia: t1..t20 em ordem de classificação
const table = (...overrides: [number, string][]) => {
  const ids = Array.from({ length: 20 }, (_, i) => `t${i + 1}`)
  overrides.forEach(([position, id]) => (ids[position - 1] = id))
  return ids
}

const zones = (ids: string[], qualifiers: Qualifier[]) =>
  QualificationZonesService.compute(ids, rules2026, qualifiers)

describe('QualificationZonesService', () => {
  it('applies the base rule when cup finalists are mid-table and eligible', () => {
    const colors = zones(table(), [
      { teamId: 't10', kind: QualifierKindEnum.CUP_CHAMPION },
      { teamId: 't12', kind: QualifierKindEnum.CUP_RUNNER_UP }
    ])

    expect(colors.slice(0, 4)).toEqual(Array(4).fill(LIBERTADORES))
    expect(colors[4]).toBe(PRE_LIBERTADORES)
    // Sula pula os finalistas da Copa, que já estão na Libertadores
    expect(colors.slice(5, 9)).toEqual(Array(4).fill(SUDAMERICANA))
    expect(colors[9]).toBe(LIBERTADORES)
    expect(colors[10]).toBe(SUDAMERICANA)
    expect(colors[11]).toBe(PRE_LIBERTADORES)
    expect(colors[12]).toBe(SUDAMERICANA)
    expect(colors.slice(13, 16)).toEqual(Array(3).fill(NEUTRAL))
    expect(colors.slice(16)).toEqual(Array(4).fill(RELEGATION))
  })

  it('passes the cup preliminary slot to the table when a finalist is already qualified', () => {
    // 2026 com o Grêmio escapando: Palmeiras (2º) campeão da Libertadores e finalista da Copa
    const colors = zones(table([2, 'pal'], [15, 'gre']), [
      { teamId: 'pal', kind: QualifierKindEnum.LIBERTADORES_CHAMPION },
      { teamId: 'pal', kind: QualifierKindEnum.CUP_FINALIST },
      { teamId: 'gre', kind: QualifierKindEnum.CUP_FINALIST }
    ])

    expect(colors.slice(0, 5)).toEqual(Array(5).fill(LIBERTADORES))
    expect(colors.slice(5, 7)).toEqual(Array(2).fill(PRE_LIBERTADORES))
    expect(colors.slice(7, 13)).toEqual(Array(6).fill(SUDAMERICANA))
    expect(colors[14]).toBe(LIBERTADORES)
  })

  it('passes a relegated finalist slot to the table (G-8)', () => {
    // 2026 com o Grêmio em 18º
    const colors = zones(table([2, 'pal'], [18, 'gre']), [
      { teamId: 'pal', kind: QualifierKindEnum.LIBERTADORES_CHAMPION },
      { teamId: 'pal', kind: QualifierKindEnum.CUP_FINALIST },
      { teamId: 'gre', kind: QualifierKindEnum.CUP_FINALIST }
    ])

    expect(colors.slice(0, 6)).toEqual(Array(6).fill(LIBERTADORES))
    expect(colors.slice(6, 8)).toEqual(Array(2).fill(PRE_LIBERTADORES))
    expect(colors.slice(8, 14)).toEqual(Array(6).fill(SUDAMERICANA))
    expect(colors.slice(14, 16)).toEqual(Array(2).fill(NEUTRAL))
    expect(colors[17]).toBe(RELEGATION)
  })

  it('gives the cup group slot to the runner-up when the champion is already qualified', () => {
    const colors = zones(table([1, 'champ'], [9, 'vice']), [
      { teamId: 'champ', kind: QualifierKindEnum.CUP_CHAMPION },
      { teamId: 'vice', kind: QualifierKindEnum.CUP_RUNNER_UP }
    ])

    expect(colors[8]).toBe(LIBERTADORES)
    // vaga de preliminar do vice desce para a tabela: 5º e 6º na preliminar
    expect(colors.slice(0, 4)).toEqual(Array(4).fill(LIBERTADORES))
    expect(colors.slice(4, 6)).toEqual(Array(2).fill(PRE_LIBERTADORES))
  })

  it('keeps a relegated continental champion in the Libertadores', () => {
    const colors = zones(table([19, 'lib']), [
      { teamId: 'lib', kind: QualifierKindEnum.LIBERTADORES_CHAMPION }
    ])

    expect(colors[18]).toBe(LIBERTADORES)
    expect(colors.slice(0, 4)).toEqual(Array(4).fill(LIBERTADORES))
    expect(colors[4]).toBe(PRE_LIBERTADORES)
  })

  it('returns neutral for every position when no rules are configured', () => {
    expect(QualificationZonesService.compute(table(), null, [])).toEqual(Array(20).fill(NEUTRAL))
  })
})
