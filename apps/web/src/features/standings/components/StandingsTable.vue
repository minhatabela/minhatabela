<script setup lang="ts">
import type { StandingPosition, QualificationZone } from '@minhatabela/domain'
import PositionBadge from './PositionBadge.vue'
import HiddenContent from './HiddenContent.vue'
import TeamBadge from '@/shared/components/TeamBadge.vue'

const { sensitive = false } = defineProps<{
  standings: StandingPosition[]
  zones: QualificationZone[]
  sensitive?: boolean
}>()

const columns = [
  { accessorKey: 'position', header: '#' },
  { accessorKey: 'team', header: 'Clube' },
  { accessorKey: 'points', header: 'PTS' },
  { accessorKey: 'matches', header: 'J' },
  { accessorKey: 'diffGoals', header: 'SG' },
  { accessorKey: 'wins', header: 'V' },
  { accessorKey: 'draws', header: 'E' },
  { accessorKey: 'losses', header: 'D' },
  { accessorKey: 'proGoals', header: 'GP' },
  { accessorKey: 'conGoals', header: 'GC' },
  { accessorKey: 'perf', header: '%' }
]
</script>

<template>
  <UCard
    variant="subtle"
    class="relative overflow-hidden"
  >
    <UTable
      :columns="columns"
      :data="standings"
      class="[&_table]:table-fixed"
    >
      <template #position-cell="{ row }">
        <PositionBadge
          :position="row.index + 1"
          :zone="zones[row.index]!"
        />
      </template>
      <template #team-cell="{ row }">
        <TeamBadge
          :emblem="row.original.emblem"
          :team="row.original.team"
        />
      </template>
      <template #points-cell="{ row }">
        <span class="text-highlighted font-bold">{{ row.original.points }}</span>
      </template>
    </UTable>
    <HiddenContent :enabled="sensitive" />
  </UCard>
</template>
