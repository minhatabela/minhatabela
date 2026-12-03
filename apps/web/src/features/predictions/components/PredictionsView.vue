<script setup lang="ts">
import { computed } from 'vue'
import { useStandingsStore } from '@/features/standings/stores/standings.store'
import RoundPagination from './RoundPagination.vue'
import OfficialResultCard from './OfficialResultCard.vue'

const store = useStandingsStore()

const currentRound = computed({
  get: () => store.currentRound,
  set: (v: number) => store.setCurrentRound(v)
})
</script>

<template>
  <div class="space-y-4">
    <RoundPagination
      v-model="currentRound"
      :max="38"
    />

    <div
      v-if="store.loading"
      class="space-y-3"
    >
      <USkeleton
        v-for="i in 10"
        :key="i"
        class="h-24 w-full"
      />
    </div>

    <div
      v-else
      class="grid grid-cols-1 gap-3 sm:grid-cols-2"
    >
      <OfficialResultCard
        v-for="match in store.roundMatches"
        :key="match.id"
        :match="match"
      />
    </div>
  </div>
</template>
