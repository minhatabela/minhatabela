<script setup lang="ts">
import { HomeAwayEnum, TurnReturnEnum } from '@minhatabela/domain'

const emit = defineEmits<{
  filter: [filters: { homeAway?: HomeAwayEnum; turnReturn?: TurnReturnEnum }]
}>()

const homeAwayOptions = [
  { label: 'Geral', value: HomeAwayEnum.ALL },
  { label: 'Casa', value: HomeAwayEnum.HOME },
  { label: 'Fora', value: HomeAwayEnum.AWAY }
]

const turnReturnOptions = [
  { label: 'Geral', value: TurnReturnEnum.BOTH },
  { label: 'Turno', value: TurnReturnEnum.TURN },
  { label: 'Returno', value: TurnReturnEnum.RETURN }
]
</script>

<template>
  <div class="flex flex-wrap gap-4">
    <div class="flex gap-1 rounded-lg bg-zinc-900 p-1">
      <button
        v-for="opt in homeAwayOptions"
        :key="opt.value"
        class="rounded-md px-3 py-1.5 text-xs font-medium transition-colors hover:bg-zinc-800"
        @click="emit('filter', { homeAway: opt.value })"
      >
        {{ opt.label }}
      </button>
    </div>

    <div class="flex gap-1 rounded-lg bg-zinc-900 p-1">
      <button
        v-for="opt in turnReturnOptions"
        :key="opt.value"
        class="rounded-md px-3 py-1.5 text-xs font-medium transition-colors hover:bg-zinc-800"
        @click="emit('filter', { turnReturn: opt.value })"
      >
        {{ opt.label }}
      </button>
    </div>
  </div>
</template>
