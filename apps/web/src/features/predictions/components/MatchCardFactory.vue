<script setup lang="ts">
import type { MatchResponse } from '@/shared/infra/HttpMatch.repository'
import OfficialResultCard from './OfficialResultCard.vue'
import PredictionCard from './PredictionCard.vue'

const { match } = defineProps<{
  match: MatchResponse
}>()

const isFinished = match.homeGoals !== undefined && match.awayGoals !== undefined
</script>

<template>
  <OfficialResultCard
    v-if="isFinished"
    :match="match"
  />
  <PredictionCard
    v-else
    :match="match"
  />
</template>
