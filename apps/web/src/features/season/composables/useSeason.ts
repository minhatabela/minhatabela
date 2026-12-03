import { ref, inject } from 'vue'
import type { SeasonSummary } from '@minhatabela/domain'
import { seasonRepoKey } from '@/shared/infra/providers'

const SEASON = 2026

export function useSeason() {
  const repo = inject(seasonRepoKey)!
  const summary = ref<SeasonSummary>()
  const loading = ref(false)

  async function load() {
    loading.value = true
    try {
      summary.value = await repo.getSummary(SEASON)
    } finally {
      loading.value = false
    }
  }

  return { summary, loading, load }
}
