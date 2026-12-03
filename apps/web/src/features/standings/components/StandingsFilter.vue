<script setup lang="ts">
import { HomeAwayEnum, TurnReturnEnum } from '@minhatabela/domain'

const emit = defineEmits<{
  filter: [filters: { homeAway?: HomeAwayEnum; turnReturn?: TurnReturnEnum }]
}>()

const homeAwayItems = [
  { label: 'Geral', value: String(HomeAwayEnum.ALL), icon: 'i-lucide-globe' },
  { label: 'Casa', value: String(HomeAwayEnum.HOME), icon: 'i-lucide-home' },
  { label: 'Fora', value: String(HomeAwayEnum.AWAY), icon: 'i-lucide-plane' }
]

const turnReturnItems = [
  { label: 'Geral', value: String(TurnReturnEnum.BOTH) },
  { label: 'Turno', value: String(TurnReturnEnum.TURN) },
  { label: 'Returno', value: String(TurnReturnEnum.RETURN) }
]

function onHomeAway(value: string) {
  emit('filter', { homeAway: Number(value) as HomeAwayEnum })
}

function onTurnReturn(value: string) {
  emit('filter', { turnReturn: Number(value) as TurnReturnEnum })
}
</script>

<template>
  <div class="flex flex-wrap gap-4">
    <UTabs
      :items="homeAwayItems"
      :default-value="String(HomeAwayEnum.ALL)"
      @update:model-value="onHomeAway"
    />
    <UTabs
      :items="turnReturnItems"
      :default-value="String(TurnReturnEnum.BOTH)"
      @update:model-value="onTurnReturn"
    />
  </div>
</template>
