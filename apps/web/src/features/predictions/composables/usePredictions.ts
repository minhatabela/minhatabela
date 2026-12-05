import { inject } from 'vue'
import { usePredictionsStore } from '../stores/predictions.store'
import { predictionRepoKey } from '@/shared/infra/providers'
import { useActiveSeason } from '@/shared/composables/useActiveSeason'

export function usePredictions() {
  const store = usePredictionsStore()
  const repo = inject(predictionRepoKey)!

  async function load() {
    store.syncing = true
    try {
      const season = await useActiveSeason().load()
      const predictions = await repo.findByUser(season!)
      store.setPredictions(predictions)
    } finally {
      store.syncing = false
    }
  }

  async function savePrediction(matchId: string, homeGoals: number, awayGoals: number) {
    store.syncing = true
    try {
      await repo.upsert(matchId, homeGoals, awayGoals)
      await load()
    } finally {
      store.syncing = false
    }
  }

  async function deletePrediction(id: string) {
    store.syncing = true
    try {
      await repo.remove(id)
      await load()
    } finally {
      store.syncing = false
    }
  }

  return { load, savePrediction, deletePrediction }
}
