<script setup lang="ts">
import type { MatchResponse } from '@/shared/infra/HttpMatch.repository'

defineProps<{
  match: MatchResponse
}>()
</script>

<template>
  <UCard
    variant="subtle"
    class="flex items-center justify-center gap-2"
  >
    <div class="flex w-full justify-between pb-2">
      <div class="pb-2 flex justify-between gap-2">
        <span class="text-xs text-slate-400">{{ match.date }}</span>
        <span class="text-xs text-slate-400">{{ match.venue?.name }}</span>
      </div>
    </div>
    <div class="flex gap-4 items-center justify-center mt-3">
      <UTooltip :text="match.homeTeam.name">
        <img
          class="w-7"
          :src="match.homeTeam.emblem"
          :alt="match.homeTeam.name"
        />
      </UTooltip>
      <span class="text-3xl px-4 w-20 text-center">
        {{ match.homeGoals ?? 'A definir' }}
      </span>
      X
      <span class="text-3xl px-4 w-20 text-center">
        {{ match.awayGoals ?? 'A definir' }}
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
