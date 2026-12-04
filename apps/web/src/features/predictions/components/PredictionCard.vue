<script lang="ts" setup>
import { ref, computed } from 'vue'
import type { MatchResponse } from '@/shared/infra/HttpMatch.repository'
import { usePredictionsStore } from '../stores/predictions.store'
import { usePredictions } from '../composables/usePredictions'
import { useAuth } from '@/shared/composables/useAuth'
import MatchOptions from './MatchOptions.vue'

const { match } = defineProps<{
  match: MatchResponse
}>()

const { user } = useAuth()
const store = usePredictionsStore()
const { savePrediction, deletePrediction } = usePredictions()

const prediction = computed(() => store.findPrediction(match.id))

const homeScore = ref<number | undefined>(prediction.value?.homeGoals)
const awayScore = ref<number | undefined>(prediction.value?.awayGoals)

const homeGoals = computed({
  get: () => homeScore.value ?? prediction.value?.homeGoals,
  set: (v: number | undefined) => {
    homeScore.value = v
    if (v !== undefined && awayGoals.value !== undefined) {
      savePrediction(match.id, v, awayGoals.value)
    }
  }
})

const awayGoals = computed({
  get: () => awayScore.value ?? prediction.value?.awayGoals,
  set: (v: number | undefined) => {
    awayScore.value = v
    if (homeGoals.value !== undefined && v !== undefined) {
      savePrediction(match.id, homeGoals.value, v)
    }
  }
})

function setHomeScore(event: FocusEvent) {
  const value = Math.abs(Number((event.target as HTMLInputElement)?.value))
  homeGoals.value = value
}

function setAwayScore(event: FocusEvent) {
  const value = Math.abs(Number((event.target as HTMLInputElement)?.value))
  awayGoals.value = value
}

function declareDraw() {
  homeScore.value = 0
  awayScore.value = 0
  savePrediction(match.id, 0, 0)
}

function assignAwayWin() {
  homeScore.value = 0
  awayScore.value = 1
  savePrediction(match.id, 0, 1)
}

function assignHomeWin() {
  homeScore.value = 1
  awayScore.value = 0
  savePrediction(match.id, 1, 0)
}

function clearPrediction() {
  const pred = prediction.value
  if (pred?.predictionId) {
    deletePrediction(pred.predictionId)
    homeScore.value = undefined
    awayScore.value = undefined
  }
}

const matchDate = computed(() => {
  if (!match.date) return undefined
  const d = new Date(match.date)
  const day = d.toLocaleDateString('pt-BR', { day: 'numeric', timeZone: 'America/Sao_Paulo' })
  const month = d
    .toLocaleDateString('pt-BR', { month: 'short', timeZone: 'America/Sao_Paulo' })
    .replace('.', '')
  const time = d.toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'America/Sao_Paulo',
    hour12: false
  })
  return `${day} ${month} ${time}`
})
</script>

<template>
  <UCard
    variant="subtle"
    class="flex items-center justify-center"
  >
    <div class="flex w-full justify-between pb-2">
      <div class="flex items-center gap-2 pb-2">
        <span
          v-if="matchDate"
          class="text-xs text-slate-400"
          >{{ matchDate }}</span
        >
        <UBadge
          v-else
          color="neutral"
          icon="i-lucide-calendar-sync"
          class="rounded-full"
          size="sm"
          variant="outline"
          label="A definir"
        />
        <span
          v-if="match.venue"
          class="text-xs text-slate-400"
          >{{ match.venue.name }}</span
        >
      </div>
      <MatchOptions
        v-if="user"
        :match="match"
        @declare-draw="declareDraw"
        @assign-away-win="assignAwayWin"
        @assign-home-win="assignHomeWin"
        @clear-prediction="clearPrediction"
      />
    </div>
    <div class="mt-3 flex items-center justify-center gap-4">
      <UTooltip :text="match.homeTeam.name">
        <img
          class="w-7"
          :src="match.homeTeam.emblem"
          :alt="match.homeTeam.name"
        />
      </UTooltip>
      <UInput
        size="xl"
        type="number"
        :max="9"
        :min="0"
        :model-value="homeGoals"
        @blur="setHomeScore"
      />
      X
      <UInput
        size="xl"
        type="number"
        :max="9"
        :min="0"
        :model-value="awayGoals"
        @blur="setAwayScore"
      />
      <UTooltip :text="match.awayTeam.name">
        <img
          class="w-7"
          :src="match.awayTeam.emblem"
          :alt="match.awayTeam.name"
        />
      </UTooltip>
    </div>
  </UCard>
</template>
