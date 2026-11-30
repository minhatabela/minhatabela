<script setup lang="ts">
import { Position } from '~~/layers/standings/domain/values/Position'
import type { SummaryTeam } from '../../domain/dtos/SeasonSummary.dto'

defineProps<{
  team: SummaryTeam
  meta?: string
}>()
</script>

<template>
  <li class="flex items-center gap-3 py-2">
    <PositionBadge
      :position="new Position(team.position)"
      :zone="team.zone"
    />
    <img
      class="size-7 shrink-0"
      :src="team.emblem"
      :alt="team.team"
    />
    <div class="flex flex-col min-w-0">
      <span class="font-semibold text-highlighted truncate">{{ team.team }}</span>
      <span
        v-if="meta"
        class="text-xs text-muted"
        >{{ meta }}</span
      >
    </div>
    <span class="ml-auto tabular-nums text-sm text-muted">
      <span class="font-bold text-highlighted">{{ team.points }}</span> pts
    </span>
  </li>
</template>
