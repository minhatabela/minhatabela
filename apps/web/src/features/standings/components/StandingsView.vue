<script setup lang="ts">
import { onMounted } from 'vue'
import { useStandings } from '../composables/useStandings'
import { useStandingsStore } from '../stores/standings.store'
import StandingsTable from './StandingsTable.vue'
import StandingsFilter from './StandingsFilter.vue'
import type { HomeAwayEnum, TurnReturnEnum } from '@minhatabela/domain'

const { load, applyFilters } = useStandings()
const store = useStandingsStore()

function onFilter(filters: { homeAway?: HomeAwayEnum; turnReturn?: TurnReturnEnum }) {
  applyFilters(filters)
}

onMounted(() => load())
</script>

<template>
  <div class="space-y-4">
    <StandingsFilter @filter="onFilter" />

    <div
      v-if="store.loading"
      class="py-8 text-center text-zinc-400"
    >
      Carregando classificação...
    </div>

    <StandingsTable
      v-else
      :standings="store.standings"
      :zones="store.zones"
    />
  </div>
</template>
