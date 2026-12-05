import type { Match } from '../entities/Match'
import type { StandingPosition } from '../dtos/StandingPosition.dto'
import { isDefined } from '../helpers/isDefined'

export interface ScheduleStrengthResult {
  teamId: string
  team: string
  emblem: string
  idt: number
  remainingMatches: number
  remainingHome: number
  remainingAway: number
  hardestOpponent: { team: string; emblem: string; performance: number } | undefined
  easiestOpponent: { team: string; emblem: string; performance: number } | undefined
}

export class ScheduleStrengthService {
  static compute(matches: Match[], standings: StandingPosition[]): ScheduleStrengthResult[] {
    const remaining = matches.filter(m => !isDefined(m.homeGoals) || !isDefined(m.awayGoals))

    if (remaining.length === 0) return []

    const perfMap = new Map<string, number>()
    for (const s of standings) {
      const maxPoints = s.matches * 3
      perfMap.set(s.teamId, maxPoints > 0 ? s.points / maxPoints : 0)
    }

    const teamInfo = new Map(standings.map(s => [s.teamId, { team: s.team, emblem: s.emblem }]))

    const teamIds = standings.map(s => s.teamId)
    const results: ScheduleStrengthResult[] = []

    for (const teamId of teamIds) {
      const teamMatches = remaining.filter(
        m => m.homeTeam.id === teamId || m.awayTeam.id === teamId
      )

      if (teamMatches.length === 0) continue

      const homeCount = teamMatches.filter(m => m.homeTeam.id === teamId).length
      const awayCount = teamMatches.filter(m => m.awayTeam.id === teamId).length

      const opponents: Array<{ id: string; perf: number }> = []

      for (const m of teamMatches) {
        const opponentId = m.homeTeam.id === teamId ? m.awayTeam.id : m.homeTeam.id
        const isAway = m.awayTeam.id === teamId
        const basPerf = perfMap.get(opponentId) ?? 0
        const adjustedPerf = isAway ? basPerf * 1.1 : basPerf * 0.9
        opponents.push({ id: opponentId, perf: adjustedPerf })
      }

      const idt = opponents.reduce((sum, o) => sum + o.perf, 0) / opponents.length

      const sorted = [...opponents].sort((a, b) => b.perf - a.perf)
      const hardestId = sorted[0]?.id
      const easiestId = sorted[sorted.length - 1]?.id

      const info = teamInfo.get(teamId)
      const hardestInfo = hardestId ? teamInfo.get(hardestId) : undefined
      const easiestInfo = easiestId ? teamInfo.get(easiestId) : undefined

      results.push({
        teamId,
        team: info?.team ?? teamId,
        emblem: info?.emblem ?? '',
        idt: Math.round(idt * 1000) / 1000,
        remainingMatches: teamMatches.length,
        remainingHome: homeCount,
        remainingAway: awayCount,
        hardestOpponent:
          hardestInfo && sorted[0]
            ? { team: hardestInfo.team, emblem: hardestInfo.emblem, performance: sorted[0].perf }
            : undefined,
        easiestOpponent:
          easiestInfo && sorted[sorted.length - 1]
            ? {
                team: easiestInfo.team,
                emblem: easiestInfo.emblem,
                performance: sorted[sorted.length - 1].perf
              }
            : undefined
      })
    }

    results.sort((a, b) => b.idt - a.idt)
    return results
  }
}
