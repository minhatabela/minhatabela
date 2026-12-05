import { ref, inject } from 'vue'
import type { SeasonSummary } from '@minhatabela/domain'
import { seasonRepoKey } from '@/shared/infra/providers'
import { useActiveSeason } from '@/shared/composables/useActiveSeason'

export function useSeason() {
  const repo = inject(seasonRepoKey)!
  const summary = ref<SeasonSummary>()
  const loading = ref(false)

  async function load() {
    loading.value = true
    try {
      const season = await useActiveSeason().load()
      summary.value = await repo.getSummary(season!)
    } finally {
      loading.value = false
    }
  }

  return { summary, loading, load }
}
