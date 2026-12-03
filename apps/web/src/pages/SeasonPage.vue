<script setup lang="ts">
import { onMounted } from 'vue'
import { useSeason } from '@/features/season/composables/useSeason'

const { summary, loading, load } = useSeason()

onMounted(() => load())
</script>

<template>
  <div class="space-y-6">
    <h1 class="text-2xl font-bold">Temporada 2026</h1>

    <div
      v-if="loading"
      class="text-zinc-400"
    >
      Carregando resumo...
    </div>

    <template v-else-if="summary">
      <div class="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div class="rounded-lg bg-zinc-900 p-4">
          <div class="text-2xl font-bold">{{ summary.playedMatches }}</div>
          <div class="text-sm text-zinc-400">Jogos realizados</div>
        </div>
        <div class="rounded-lg bg-zinc-900 p-4">
          <div class="text-2xl font-bold">{{ summary.remainingMatches }}</div>
          <div class="text-sm text-zinc-400">Jogos restantes</div>
        </div>
        <div class="rounded-lg bg-zinc-900 p-4">
          <div class="text-2xl font-bold">{{ summary.highlights.totalGoals }}</div>
          <div class="text-sm text-zinc-400">Gols totais</div>
        </div>
        <div class="rounded-lg bg-zinc-900 p-4">
          <div class="text-2xl font-bold">{{ summary.highlights.goalsPerMatch }}</div>
          <div class="text-sm text-zinc-400">Gols/jogo</div>
        </div>
      </div>

      <div
        v-if="summary.champion"
        class="rounded-lg bg-zinc-900 p-6"
      >
        <div class="text-sm text-zinc-400">Líder</div>
        <div class="text-xl font-bold">{{ summary.champion.team }}</div>
        <div class="text-zinc-400">{{ summary.champion.points }} pontos</div>
        <span
          v-if="summary.champion.clinched"
          class="mt-1 inline-block rounded bg-lime-500/20 px-2 py-0.5 text-xs text-lime-400"
        >
          Campeão
        </span>
      </div>
    </template>
  </div>
</template>
