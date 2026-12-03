<script setup lang="ts">
import { ref, computed } from 'vue'

const MAX_ROUNDS = 38
const MID_SEASON_ROUND = MAX_ROUNDS / 2

const selectedRound = defineModel<number>()

const { fillPrevious = false } = defineProps<{
  fillPrevious?: boolean
}>()

function fillRounds(start: number) {
  return Array.from({ length: MID_SEASON_ROUND }, (_, index) => start + index)
}

const TURN_ROUNDS = fillRounds(1)
const RETURN_ROUNDS = fillRounds(MID_SEASON_ROUND + 1)

const page = ref(
  selectedRound.value !== undefined && selectedRound.value > MID_SEASON_ROUND ? 2 : 1
)
const rounds = computed(() => (page.value === 1 ? TURN_ROUNDS : RETURN_ROUNDS))

function findBadgeVariant(round: number) {
  if (selectedRound.value === round) return 'solid'
  if (selectedRound.value !== undefined && selectedRound.value >= round && fillPrevious)
    return 'solid'
  return 'outline'
}

function selectRound(round: number | undefined) {
  selectedRound.value = round
}

function goToPage(value: number) {
  page.value = value
}
</script>

<template>
  <div class="grid grid-cols-5 gap-2">
    <UButton
      v-for="round in rounds"
      :key="round"
      style="height: 24px; width: 24px"
      class="rounded-full p-0 font-bold justify-center mx-auto cursor-pointer"
      :variant="findBadgeVariant(round)"
      :label="String(round)"
      :color="selectedRound === round ? 'primary' : 'neutral'"
      @click="selectRound(round)"
    />
    <UButton
      variant="subtle"
      icon="lucide-x"
      style="height: 24px; width: 24px"
      class="p-0 font-bold justify-center mx-auto cursor-pointer"
      color="error"
      @click="selectRound(undefined)"
    />
  </div>
  <div class="flex justify-between mt-2">
    <UButton
      icon="i-lucide-corner-up-right"
      label="turno"
      size="xs"
      variant="ghost"
      color="neutral"
      :disabled="page === 1"
      @click="goToPage(1)"
    />
    <UButton
      trailing-icon="i-lucide-corner-down-left"
      label="returno"
      :disabled="page === 2"
      variant="ghost"
      size="xs"
      color="neutral"
      @click="goToPage(2)"
    />
  </div>
</template>
