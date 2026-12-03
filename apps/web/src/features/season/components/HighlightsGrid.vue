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
    <UCard variant="subtle">
      <div class="text-2xl font-bold">{{ playedMatches }}</div>
      <div class="text-muted text-xs">Realizados</div>
    </UCard>
    <UCard variant="subtle">
      <div class="text-2xl font-bold">{{ remainingMatches }}</div>
      <div class="text-muted text-xs">Restantes</div>
    </UCard>
    <UCard variant="subtle">
      <div class="text-2xl font-bold">{{ highlights.totalGoals }}</div>
      <div class="text-muted text-xs">Gols</div>
    </UCard>
    <UCard variant="subtle">
      <div class="text-2xl font-bold">{{ highlights.goalsPerMatch }}</div>
      <div class="text-muted text-xs">Gols/jogo</div>
    </UCard>
    <UCard
      v-if="highlights.bestAttack"
      variant="subtle"
    >
      <div class="text-2xl font-bold">{{ highlights.bestAttack.value }}</div>
      <div class="text-muted text-xs">Melhor ataque ({{ highlights.bestAttack.team.team }})</div>
    </UCard>
    <UCard
      v-if="highlights.bestDefense"
      variant="subtle"
    >
      <div class="text-2xl font-bold">{{ highlights.bestDefense.value }}</div>
      <div class="text-muted text-xs">Melhor defesa ({{ highlights.bestDefense.team.team }})</div>
    </UCard>
  </div>
</template>
