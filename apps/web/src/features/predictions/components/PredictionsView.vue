<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useStandingsStore } from '@/features/standings/stores/standings.store'
import { usePredictions } from '../composables/usePredictions'
import { useAuth } from '@/shared/composables/useAuth'
import RoundPagination from './RoundPagination.vue'
import MatchCardFactory from './MatchCardFactory.vue'

const store = useStandingsStore()
const { user } = useAuth()
const { load: loadPredictions } = usePredictions()

const roundMatches = computed(() => store.roundMatches)
</script>

<template>
  <div class="flex w-full flex-col gap-4">
    <RoundPagination v-model="store.currentRound!" />
    <div
      v-if="roundMatches.length"
      class="grid grid-cols-1 gap-4 sm:grid-cols-2"
    >
      <MatchCardFactory
        v-for="match in roundMatches"
        :key="match.id"
        :match="match"
      />
    </div>
    <div
      v-else
      class="grid lg:grid-cols-2 gap-4"
    >
      <USkeleton
        v-for="i in 10"
        :key="i"
        class="w-full h-24"
      />
    </div>
  </div>
</template>
