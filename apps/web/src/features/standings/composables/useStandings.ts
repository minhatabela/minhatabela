import { inject } from 'vue'
import { useStandingsStore } from '../stores/standings.store'
import { standingsRepoKey, matchRepoKey } from '@/shared/infra/providers'

const SEASON = 2026

export function useStandings() {
  const store = useStandingsStore()
  const repo = inject(standingsRepoKey)!
  const matchRepo = inject(matchRepoKey)!

  async function load() {
    store.loading = true
    try {
      const [{ standings, zones }, allMatches] = await Promise.all([
        repo.getWithZones(SEASON, store.filters),
        matchRepo.findBySeason(SEASON)
      ])
      store.setStandings(standings)
      store.setZones(zones)
      store.setMatches(allMatches)

      const played = allMatches.filter(m => m.homeGoals !== undefined || m.awayGoals !== undefined)
      const latestRound = played.length > 0 ? Math.max(...played.map(m => m.round ?? 0)) : 1
      store.setCurrentRound(latestRound)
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
