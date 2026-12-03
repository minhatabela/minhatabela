<script setup lang="ts">
import { computed } from 'vue'
import type { StandingPosition, QualificationZone } from '@minhatabela/domain'
import { StandingPositionColorEnum } from '@minhatabela/domain'

const props = defineProps<{
  standings: StandingPosition[]
  zones: QualificationZone[]
}>()

const zoneColorMap: Record<string, string> = {
  [StandingPositionColorEnum.LIBERTADORES]: 'border-l-green-500',
  [StandingPositionColorEnum.PRE_LIBERTADORES]: 'border-l-yellow-500',
  [StandingPositionColorEnum.SUDAMERICANA]: 'border-l-blue-500',
  [StandingPositionColorEnum.RELEGATION]: 'border-l-red-500',
  [StandingPositionColorEnum.NEUTRAL]: 'border-l-transparent'
}

function zoneClass(index: number): string {
  const zone = props.zones[index]
  return zone ? (zoneColorMap[zone.color] ?? 'border-l-transparent') : 'border-l-transparent'
}

const headers = [
  { label: '#', key: 'position' },
  { label: 'Clube', key: 'team' },
  { label: 'PTS', key: 'points' },
  { label: 'J', key: 'matches' },
  { label: 'V', key: 'wins' },
  { label: 'E', key: 'draws' },
  { label: 'D', key: 'losses' },
  { label: 'GP', key: 'proGoals' },
  { label: 'GC', key: 'conGoals' },
  { label: 'SG', key: 'diffGoals' },
  { label: '%', key: 'perf' }
]
</script>

<template>
  <div class="overflow-x-auto">
    <table class="w-full text-sm">
      <thead>
        <tr class="border-b border-zinc-800 text-left text-xs text-zinc-400">
          <th
            v-for="h in headers"
            :key="h.key"
            class="px-2 py-2"
            :class="h.key !== 'team' ? 'text-right' : ''"
          >
            {{ h.label }}
          </th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="(row, index) in standings"
          :key="row.teamId"
          class="border-b border-zinc-800/50 border-l-2"
          :class="zoneClass(index)"
        >
          <td class="px-2 py-2 text-right text-zinc-400">{{ index + 1 }}</td>
          <td class="px-2 py-2">
            <div class="flex items-center gap-2">
              <img
                v-if="row.emblem"
                :src="row.emblem"
                :alt="row.team"
                class="h-5 w-5"
              />
              <span class="font-medium">{{ row.team }}</span>
            </div>
          </td>
          <td class="px-2 py-2 text-right font-bold">{{ row.points }}</td>
          <td class="px-2 py-2 text-right text-zinc-400">{{ row.matches }}</td>
          <td class="px-2 py-2 text-right text-zinc-400">{{ row.wins }}</td>
          <td class="px-2 py-2 text-right text-zinc-400">{{ row.draws }}</td>
          <td class="px-2 py-2 text-right text-zinc-400">{{ row.losses }}</td>
          <td class="px-2 py-2 text-right text-zinc-400">{{ row.proGoals }}</td>
          <td class="px-2 py-2 text-right text-zinc-400">{{ row.conGoals }}</td>
          <td class="px-2 py-2 text-right text-zinc-400">{{ row.diffGoals }}</td>
          <td class="px-2 py-2 text-right text-zinc-400">{{ row.perf }}%</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
