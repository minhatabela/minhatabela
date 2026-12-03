<script setup lang="ts">
import { onMounted } from 'vue'
import { useStandings } from '@/features/standings/composables/useStandings'
import { useStandingsStore } from '@/features/standings/stores/standings.store'

const { load } = useStandings()
const store = useStandingsStore()

onMounted(() => load())
</script>

<template>
  <div class="space-y-6">
    <h1 class="text-2xl font-bold">Simulador</h1>

    <div
      v-if="store.loading"
      class="text-zinc-400"
    >
      Carregando classificação...
    </div>

    <table
      v-else-if="store.standings.length"
      class="w-full text-sm"
    >
      <thead>
        <tr class="border-b border-zinc-800 text-left text-zinc-400">
          <th class="px-2 py-2">#</th>
          <th class="px-2 py-2">Clube</th>
          <th class="px-2 py-2 text-right">PTS</th>
          <th class="px-2 py-2 text-right">J</th>
          <th class="px-2 py-2 text-right">V</th>
          <th class="px-2 py-2 text-right">SG</th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="(row, index) in store.standings"
          :key="row.teamId"
          class="border-b border-zinc-800/50"
        >
          <td class="px-2 py-2 text-zinc-400">{{ index + 1 }}</td>
          <td class="px-2 py-2 font-medium">{{ row.team }}</td>
          <td class="px-2 py-2 text-right font-bold">{{ row.points }}</td>
          <td class="px-2 py-2 text-right text-zinc-400">{{ row.matches }}</td>
          <td class="px-2 py-2 text-right text-zinc-400">{{ row.wins }}</td>
          <td class="px-2 py-2 text-right text-zinc-400">{{ row.diffGoals }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
