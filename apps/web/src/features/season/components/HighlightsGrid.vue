<script setup lang="ts">
import { computed } from 'vue'
import type { SeasonHighlights } from '@minhatabela/domain'

const { highlights, playedMatches } = defineProps<{
  highlights: SeasonHighlights
  playedMatches: number
}>()

const teamTiles = computed(() =>
  [
    {
      label: 'Melhor ataque',
      icon: 'i-lucide-goal',
      item: highlights.bestAttack,
      unit: 'gols marcados'
    },
    {
      label: 'Melhor defesa',
      icon: 'i-lucide-shield',
      item: highlights.bestDefense,
      unit: 'gols sofridos'
    },
    { label: 'Mais vitórias', icon: 'i-lucide-flame', item: highlights.mostWins, unit: 'vitórias' }
  ].filter(tile => tile.item)
)

const biggestWin = computed(() => highlights.biggestWin)
</script>

<template>
  <section class="flex flex-col gap-3">
    <h3 class="text-lg font-bold text-highlighted">Destaques da temporada</h3>
    <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
      <UCard
        v-for="tile in teamTiles"
        :key="tile.label"
        variant="subtle"
      >
        <div class="flex items-center gap-2 text-sm text-muted">
          <UIcon
            :name="tile.icon"
            class="size-4"
          />
          {{ tile.label }}
        </div>
        <div class="mt-3 flex items-center gap-2">
          <img
            class="size-6"
            :src="tile.item!.team.emblem"
            :alt="tile.item!.team.team"
          />
          <span class="font-semibold text-highlighted truncate">{{ tile.item!.team.team }}</span>
        </div>
        <p class="mt-1 text-sm text-muted">
          <span class="text-2xl font-bold tabular-nums text-highlighted">{{
            tile.item!.value
          }}</span>
          {{ tile.unit }}
        </p>
      </UCard>

      <UCard
        v-if="biggestWin"
        variant="subtle"
      >
        <div class="flex items-center gap-2 text-sm text-muted">
          <UIcon
            name="i-lucide-zap"
            class="size-4"
          />
          Maior goleada
        </div>
        <div class="mt-3 flex items-center justify-between gap-2">
          <img
            class="size-7"
            :src="biggestWin.homeTeam.emblem"
            :alt="biggestWin.homeTeam.name"
          />
          <span class="text-2xl font-bold tabular-nums text-highlighted">
            {{ biggestWin.homeGoals }} x {{ biggestWin.awayGoals }}
          </span>
          <img
            class="size-7"
            :src="biggestWin.awayTeam.emblem"
            :alt="biggestWin.awayTeam.name"
          />
        </div>
        <p class="mt-1 text-sm text-muted truncate">
          {{ biggestWin.homeTeam.name }} x {{ biggestWin.awayTeam.name }}
          <template v-if="biggestWin.round"> · rodada {{ biggestWin.round }}</template>
        </p>
      </UCard>

      <UCard variant="subtle">
        <div class="flex items-center gap-2 text-sm text-muted">
          <UIcon
            name="i-lucide-chart-column"
            class="size-4"
          />
          Gols na temporada
        </div>
        <p class="mt-3 text-2xl font-bold tabular-nums text-highlighted">
          {{ highlights.totalGoals }}
        </p>
        <p class="mt-1 text-sm text-muted">
          {{ highlights.goalsPerMatch.toLocaleString('pt-BR') }} por jogo em
          {{ playedMatches }} partidas
        </p>
      </UCard>
    </div>
  </section>
</template>
