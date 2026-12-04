<script lang="ts" setup>
import { computed } from 'vue'
import type { MatchResponse } from '@/shared/infra/HttpMatch.repository'

const { match } = defineProps<{
  match: MatchResponse
}>()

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
    class="flex items-center justify-center gap-2"
  >
    <div class="flex w-full justify-between pb-2">
      <div class="pb-2 flex justify-between gap-2">
        <span class="text-xs text-slate-400">{{ matchDate }}</span>
        <span class="text-xs text-slate-400">{{ match.venue?.name }}</span>
      </div>
    </div>
    <div class="flex gap-4 items-center justify-center mt-3">
      <UTooltip :text="match.homeTeam.name">
        <img
          class="w-7"
          :src="match.homeTeam.emblem"
          alt=""
        />
      </UTooltip>
      <span class="text-3xl px-4 w-20 text-center">{{ match.homeGoals }}</span>
      X
      <span class="text-3xl px-4 w-20 text-center">{{ match.awayGoals }}</span>
      <UTooltip :text="match.awayTeam.name">
        <img
          class="w-7"
          :src="match.awayTeam.emblem"
          alt=""
        />
      </UTooltip>
    </div>
  </UCard>
</template>
