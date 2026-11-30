<script setup lang="ts">
import type { NextSeasonTeam } from '../../domain/dtos/SeasonSummary.dto'

defineProps<{
  teams: NextSeasonTeam[]
  season: number
  provisional: boolean
}>()
</script>

<template>
  <section class="flex flex-col gap-3">
    <div class="flex flex-wrap items-baseline gap-x-3">
      <h3 class="text-lg font-bold text-highlighted">Série A {{ season }}</h3>
      <p class="text-sm text-muted">
        {{ provisional ? 'Participantes prováveis, pela tabela atual' : 'Os 20 participantes' }}
      </p>
    </div>
    <ul class="grid grid-cols-4 gap-2 sm:grid-cols-5 lg:grid-cols-10">
      <li
        v-for="team in teams"
        :key="team.teamId"
        class="relative flex flex-col items-center gap-1 rounded-xl px-2 py-3 ring"
        :class="team.promoted ? 'ring-primary/50 bg-primary/5' : 'ring-default'"
      >
        <UBadge
          v-if="team.promoted"
          label="novo"
          size="sm"
          color="primary"
          class="absolute -top-2 rounded-full"
        />
        <img
          class="size-9"
          :src="team.emblem"
          :alt="team.team"
        />
        <span class="w-full truncate text-center text-xs text-muted">{{ team.team }}</span>
      </li>
    </ul>
  </section>
</template>
