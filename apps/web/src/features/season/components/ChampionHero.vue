<script setup lang="ts">
import type { SummaryTeam } from '@minhatabela/domain'

defineProps<{
  champion: SummaryTeam
}>()
</script>

<template>
  <div class="rounded-lg bg-zinc-900 p-6">
    <div class="flex items-center gap-4">
      <img
        v-if="champion.emblem"
        :src="champion.emblem"
        :alt="champion.team"
        class="h-12 w-12"
      />
      <div>
        <div class="text-sm text-zinc-400">Líder</div>
        <div class="text-xl font-bold">{{ champion.team }}</div>
        <div class="text-zinc-400">{{ champion.points }} pontos — {{ champion.position }}º</div>
      </div>
      <span
        v-if="champion.clinched"
        class="ml-auto rounded bg-lime-500/20 px-3 py-1 text-sm font-medium text-lime-400"
      >
        Campeão
      </span>
    </div>
  </div>
</template>
