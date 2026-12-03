<script setup lang="ts">
import { computed } from 'vue'
import type { QualificationZone } from '@minhatabela/domain'

const props = defineProps<{
  position: number
  zone: QualificationZone
}>()

const popoverMode = computed(() =>
  typeof window !== 'undefined' && window.innerWidth < 767 ? ('click' as const) : ('hover' as const)
)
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
        class="cursor-help justify-center rounded-full p-0 font-bold"
        style="height: 24px; width: 24px"
      >
        {{ position }}
      </UBadge>
    </UChip>
    <template #content>
      <div class="flex max-w-72 flex-col gap-1 p-3 text-sm">
        <div class="text-highlighted flex items-center gap-2 font-semibold">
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
    class="justify-center rounded-full p-0 font-bold"
    style="height: 24px; width: 24px"
  >
    {{ position }}
  </UBadge>
</template>
