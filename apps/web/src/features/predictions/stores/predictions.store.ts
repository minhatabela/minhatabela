import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import type { PredictionResponse } from '@/shared/infra/HttpPrediction.repository'

export const usePredictionsStore = defineStore('predictions', () => {
  const predictions = ref<Map<string, PredictionResponse>>(new Map())
  const syncing = ref(false)

  function setPredictions(items: PredictionResponse[]) {
    predictions.value = new Map(items.map(p => [p.matchId, p]))
  }

  function findPrediction(matchId: string): PredictionResponse | undefined {
    return predictions.value.get(matchId)
  }

  function hasPrediction(matchId: string): boolean {
    return predictions.value.has(matchId)
  }

  function deletePrediction(matchId: string) {
    predictions.value.delete(matchId)
  }

  function clearPredictions() {
    predictions.value = new Map()
  }

  return {
    predictions,
    syncing,
    setPredictions,
    findPrediction,
    hasPrediction,
    deletePrediction,
    clearPredictions
  }
})
