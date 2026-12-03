import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import {
  HomeAwayEnum,
  TurnReturnEnum,
  type StandingPosition,
  type QualificationZone,
  type StandingsFilters
} from '@minhatabela/domain'
import type { MatchResponse } from '@/shared/infra/HttpMatch.repository'

export const useStandingsStore = defineStore('standings', () => {
  const standings = ref<StandingPosition[]>([])
  const zones = ref<QualificationZone[]>([])
  const loading = ref(false)
  const filters = ref<StandingsFilters>({
    homeAway: HomeAwayEnum.ALL,
    turnReturn: TurnReturnEnum.BOTH,
    peakRound: undefined
  })
  const currentRound = ref(1)
  const matches = ref<MatchResponse[]>([])

  function setStandings(data: StandingPosition[]) {
    standings.value = data
  }

  function setZones(data: QualificationZone[]) {
    zones.value = data
  }

  function setFilters(partial: Partial<StandingsFilters>) {
    Object.assign(filters.value, partial)
  }

  function setCurrentRound(round: number) {
    currentRound.value = round
  }

  function setMatches(data: MatchResponse[]) {
    matches.value = data
  }

  const roundMatches = computed(() => matches.value.filter(m => m.round === currentRound.value))

  return {
    standings,
    zones,
    loading,
    filters,
    currentRound,
    matches,
    roundMatches,
    setStandings,
    setZones,
    setFilters,
    setCurrentRound,
    setMatches
  }
})
