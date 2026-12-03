<script setup lang="ts">
import type { SummaryTeam } from '@minhatabela/domain'

defineProps<{
  title: string
  color: string
  teams: SummaryTeam[]
}>()

const colorMap: Record<string, string> = {
  green: 'border-l-green-500',
  yellow: 'border-l-yellow-500',
  blue: 'border-l-blue-500',
  red: 'border-l-red-500'
}
</script>

<template>
  <div
    v-if="teams.length"
    class="space-y-2"
  >
    <h3 class="text-sm font-medium text-zinc-400">{{ title }}</h3>
    <div class="space-y-1">
      <div
        v-for="team in teams"
        :key="team.teamId"
        class="flex items-center gap-3 rounded-lg border-l-2 bg-zinc-900 px-4 py-2"
        :class="colorMap[color] ?? 'border-l-zinc-700'"
      >
        <span class="w-6 text-right text-sm text-zinc-400">{{ team.position }}º</span>
        <img
          v-if="team.emblem"
          :src="team.emblem"
          :alt="team.team"
          class="h-5 w-5"
        />
        <span class="font-medium">{{ team.team }}</span>
        <span class="ml-auto text-sm text-zinc-400">{{ team.points }} pts</span>
        <span
          v-if="team.clinched"
          class="rounded bg-zinc-800 px-2 py-0.5 text-xs text-zinc-300"
        >
          Confirmado
        </span>
      </div>
    </div>
  </div>
</template>
