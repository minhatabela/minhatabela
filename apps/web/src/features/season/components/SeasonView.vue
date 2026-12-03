<script setup lang="ts">
import { onMounted } from 'vue'
import { useSeason } from '../composables/useSeason'
import ChampionHero from './ChampionHero.vue'
import HighlightsGrid from './HighlightsGrid.vue'
import ZoneSection from './ZoneSection.vue'

const { summary, loading, load } = useSeason()

onMounted(() => load())
</script>

<template>
  <div class="space-y-6">
    <div
      v-if="loading"
      class="py-8 text-center text-zinc-400"
    >
      Carregando resumo da temporada...
    </div>

    <template v-else-if="summary">
      <ChampionHero
        v-if="summary.champion"
        :champion="summary.champion"
      />

      <HighlightsGrid
        :highlights="summary.highlights"
        :played-matches="summary.playedMatches"
        :remaining-matches="summary.remainingMatches"
      />

      <ZoneSection
        title="Libertadores — Fase de Grupos"
        color="green"
        :teams="summary.libertadoresGroups"
      />
      <ZoneSection
        title="Libertadores — Fase Preliminar"
        color="yellow"
        :teams="summary.libertadoresPreliminary"
      />
      <ZoneSection
        title="Sul-Americana"
        color="blue"
        :teams="summary.sudamericana"
      />
      <ZoneSection
        title="Rebaixamento"
        color="red"
        :teams="summary.relegated"
      />
    </template>
  </div>
</template>
