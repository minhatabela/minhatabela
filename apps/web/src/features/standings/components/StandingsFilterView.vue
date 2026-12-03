<script setup lang="ts">
import { useAuth } from '@/shared/composables/useAuth'
import FilterVisitorCTA from './FilterVisitorCTA.vue'
import StandingsFilter from './StandingsFilter.vue'

const { user } = useAuth()
</script>

<template>
  <UPopover
    :content="{
      align: 'start',
      side: 'bottom',
      sideOffset: 10
    }"
  >
    <UButton
      icon="i-lucide-filter"
      variant="ghost"
    />

    <template #content>
      <FilterVisitorCTA v-if="!user" />
      <StandingsFilter v-else />
    </template>
  </UPopover>
</template>
