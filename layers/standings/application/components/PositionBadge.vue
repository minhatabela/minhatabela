<script setup lang="ts">
import type { StandingPositionColorEnum } from '../../domain/enums/StandingsPositionColor.enum'
import type { Position } from '../../domain/values/Position'

const { position, color } = defineProps<{
  position: Position
  color: StandingPositionColorEnum
}>()
</script>
<template>
  <UBadge
    :color="color"
    class="rounded-full p-0 font-bold justify-center"
    style="height: 24px; width: 24px"
  >
    {{ position._value }}
  </UBadge>
</template>
