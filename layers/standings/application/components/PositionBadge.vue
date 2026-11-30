<script setup lang="ts">
import type { QualificationZone } from '../../domain/dtos/QualificationZone.dto'
import type { Position } from '../../domain/values/Position'

const { position, zone } = defineProps<{
  position: Position
  zone: QualificationZone
}>()

const { width } = useWindowSize()

const popoverMode = computed(() => (width.value < 767 ? 'click' : 'hover'))
</script>
<template>
  <UPopover
    v-if="zone.title"
    :mode="popoverMode"
    :open-delay="100"
    :close-delay="100"
  >
    <UChip
      :show="zone.highlighted"
      color="neutral"
      size="sm"
      position="top-right"
    >
      <UBadge
        :color="zone.color"
        class="rounded-full p-0 font-bold justify-center cursor-help"
        style="height: 24px; width: 24px"
      >
        {{ position._value }}
      </UBadge>
    </UChip>
    <template #content>
      <div class="flex flex-col gap-1 p-3 max-w-72 text-sm">
        <div class="flex items-center gap-2 font-semibold text-highlighted">
          <UBadge
            :color="zone.color"
            class="rounded-full p-0"
            style="height: 10px; width: 10px"
          />
          {{ zone.title }}
        </div>
        <p
          v-for="detail in zone.details"
          :key="detail"
          class="text-muted"
        >
          {{ detail }}
        </p>
      </div>
    </template>
  </UPopover>
  <UBadge
    v-else
    :color="zone.color"
    class="rounded-full p-0 font-bold justify-center"
    style="height: 24px; width: 24px"
  >
    {{ position._value }}
  </UBadge>
</template>
