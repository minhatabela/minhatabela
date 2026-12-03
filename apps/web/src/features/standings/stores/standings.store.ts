import { ref } from 'vue'
import { defineStore } from 'pinia'
import {
  HomeAwayEnum,
  TurnReturnEnum,
  type StandingPosition,
  type QualificationZone,
  type StandingsFilters
} from '@minhatabela/domain'

export const useStandingsStore = defineStore('standings', () => {
  const standings = ref<StandingPosition[]>([])
  const zones = ref<QualificationZone[]>([])
  const loading = ref(false)
  const filters = ref<StandingsFilters>({
    homeAway: HomeAwayEnum.ALL,
    turnReturn: TurnReturnEnum.BOTH,
    peakRound: undefined
  })

  function setStandings(data: StandingPosition[]) {
    standings.value = data
  }

  function setZones(data: QualificationZone[]) {
    zones.value = data
  }

  function setFilters(partial: Partial<StandingsFilters>) {
    Object.assign(filters.value, partial)
  }

  return { standings, zones, loading, filters, setStandings, setZones, setFilters }
})
