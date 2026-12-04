<script setup lang="ts">
import { computed } from 'vue'
import type { MatchResponse } from '@/shared/infra/HttpMatch.repository'

const { match } = defineProps<{
  match: MatchResponse
}>()

const matchDate = computed(() => {
  if (!match.date) return undefined
  const d = new Date(match.date)
  return d.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'America/Sao_Paulo'
  })
})
</script>

<template>
  <UCard
    variant="subtle"
    class="flex items-center justify-center gap-2"
  >
    <div class="flex w-full justify-between pb-2">
      <div class="flex gap-2 pb-2">
        <span
          v-if="matchDate"
          class="text-xs text-slate-400"
          >{{ matchDate }}</span
        >
        <span
          v-if="match.venue"
          class="text-xs text-slate-400"
          >{{ match.venue.name }}</span
        >
      </div>
    </div>
    <div class="mt-3 flex items-center justify-center gap-4">
      <UTooltip :text="match.homeTeam.name">
        <img
          class="w-7"
          :src="match.homeTeam.emblem"
          :alt="match.homeTeam.name"
        />
      </UTooltip>
      <span class="w-20 px-4 text-center text-3xl">
        {{ match.homeGoals ?? '-' }}
      </span>
      X
      <span class="w-20 px-4 text-center text-3xl">
        {{ match.awayGoals ?? '-' }}
      </span>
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
