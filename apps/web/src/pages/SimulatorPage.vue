<script setup lang="ts">
import StandingsView from '@/features/standings/components/StandingsView.vue'
import PredictionsView from '@/features/predictions/components/PredictionsView.vue'
</script>

<template>
  <div class="flex flex-col xl:flex-row gap-16 lg:px-0 px-8 justify-between">
    <StandingsView />
    <PredictionsView />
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
