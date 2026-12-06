<script setup lang="ts">
import StandingsView from '@/features/standings/components/StandingsView.vue'
import PredictionsView from '@/features/predictions/components/PredictionsView.vue'
import AdSlot from '@/shared/components/AdSlot.vue'
</script>

<template>
  <div>
    <div class="mx-auto max-w-3xl px-8 pb-4 lg:px-0">
      <AdSlot
        slot="2455972949"
        format="horizontal"
      />
    </div>
    <div class="flex flex-col gap-16 justify-between px-8 xl:flex-row lg:px-0">
      <StandingsView />
      <PredictionsView />
    </div>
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
