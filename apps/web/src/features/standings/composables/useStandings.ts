import { inject } from 'vue'
import { useStandingsStore } from '../stores/standings.store'
import { standingsRepoKey } from '@/shared/infra/providers'

const SEASON = 2026

export function useStandings() {
  const store = useStandingsStore()
  const repo = inject(standingsRepoKey)!

  async function load() {
    store.loading = true
    try {
      const { standings, zones } = await repo.getWithZones(SEASON, store.filters)
      store.setStandings(standings)
      store.setZones(zones)
    } finally {
      store.loading = false
    }
  }

  async function applyFilters(partial: Parameters<typeof store.setFilters>[0]) {
    store.setFilters(partial)
    await load()
  }

  return { load, applyFilters }
}
