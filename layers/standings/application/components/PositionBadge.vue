<script setup lang="ts">
import { PositionColorFactory } from '../../domain/factories/PositionColor.factory'
import type { Position } from '../../domain/values/Position'
import type { QualificationRules } from '../../domain/values/QualificationRules'

const { position, rules, totalTeams } = defineProps<{
  position: Position
  rules: QualificationRules | null
  totalTeams: number
}>()

const standingsPositionColor = computed(() => {
  return PositionColorFactory.make(position, rules, totalTeams)
})
</script>
<template>
  <UBadge
    :color="standingsPositionColor"
    class="rounded-full p-0 font-bold justify-center"
    style="height: 24px; width: 24px"
  >
    {{ position._value }}
  </UBadge>
</template>
