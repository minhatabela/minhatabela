<script setup lang="ts">
import type { SeasonHighlights } from '@minhatabela/domain'

defineProps<{
  highlights: SeasonHighlights
  playedMatches: number
  remainingMatches: number
}>()
</script>

<template>
  <div class="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
    <div class="rounded-lg bg-zinc-900 p-4">
      <div class="text-2xl font-bold">{{ playedMatches }}</div>
      <div class="text-xs text-zinc-400">Realizados</div>
    </div>
    <div class="rounded-lg bg-zinc-900 p-4">
      <div class="text-2xl font-bold">{{ remainingMatches }}</div>
      <div class="text-xs text-zinc-400">Restantes</div>
    </div>
    <div class="rounded-lg bg-zinc-900 p-4">
      <div class="text-2xl font-bold">{{ highlights.totalGoals }}</div>
      <div class="text-xs text-zinc-400">Gols</div>
    </div>
    <div class="rounded-lg bg-zinc-900 p-4">
      <div class="text-2xl font-bold">{{ highlights.goalsPerMatch }}</div>
      <div class="text-xs text-zinc-400">Gols/jogo</div>
    </div>
    <div
      v-if="highlights.bestAttack"
      class="rounded-lg bg-zinc-900 p-4"
    >
      <div class="text-2xl font-bold">{{ highlights.bestAttack.value }}</div>
      <div class="text-xs text-zinc-400">Melhor ataque ({{ highlights.bestAttack.team.team }})</div>
    </div>
    <div
      v-if="highlights.bestDefense"
      class="rounded-lg bg-zinc-900 p-4"
    >
      <div class="text-2xl font-bold">{{ highlights.bestDefense.value }}</div>
      <div class="text-xs text-zinc-400">
        Melhor defesa ({{ highlights.bestDefense.team.team }})
      </div>
    </div>
  </div>
</template>
