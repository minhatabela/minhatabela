import { ref } from 'vue'
import { defineStore } from 'pinia'
import type { PredictionResponse } from '@/shared/infra/HttpPrediction.repository'

export const usePredictionsStore = defineStore('predictions', () => {
  const predictions = ref<Map<string, PredictionResponse>>(new Map())
  const syncing = ref(false)

  function setPredictions(items: PredictionResponse[]) {
    predictions.value = new Map(items.map(p => [p.id, p]))
  }

  function clearPredictions() {
    predictions.value = new Map()
  }

  return { predictions, syncing, setPredictions, clearPredictions }
})
