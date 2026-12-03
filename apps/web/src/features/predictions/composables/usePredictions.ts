import { inject } from 'vue'
import { usePredictionsStore } from '../stores/predictions.store'
import { predictionRepoKey } from '@/shared/infra/providers'

const SEASON = 2026

export function usePredictions() {
  const store = usePredictionsStore()
  const repo = inject(predictionRepoKey)!

  async function load() {
    store.syncing = true
    try {
      const predictions = await repo.findByUser(SEASON)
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
