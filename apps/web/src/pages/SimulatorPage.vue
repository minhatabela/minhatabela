<script setup lang="ts">
import StandingsView from '@/features/standings/components/StandingsView.vue'
import PredictionsView from '@/features/predictions/components/PredictionsView.vue'
</script>

<template>
  <div class="flex flex-col xl:flex-row gap-16 lg:px-0 px-8 justify-between overflow-hidden">
    <StandingsView class="min-w-0 flex-1" />
    <PredictionsView class="min-w-0 flex-1" />
  </div>
</template>

<style>
td {
  padding-top: 0.5rem;
  padding-bottom: 0.5rem;
}

input[type='number'] {
  width: 5rem;
}
</style>
