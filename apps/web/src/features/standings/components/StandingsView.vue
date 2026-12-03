<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useToggle } from '@vueuse/shared'
import { useStandings } from '../composables/useStandings'
import { useStandingsStore } from '../stores/standings.store'
import StandingsTable from './StandingsTable.vue'
import StandingsFilterView from './StandingsFilterView.vue'

const { load } = useStandings()
const store = useStandingsStore()

const [sensitive, toggleSensitive] = useToggle()

const isNarrow = typeof window !== 'undefined' && window.innerWidth < 500

onMounted(() => load())
</script>

<template>
  <div class="w-full">
    <div class="flex gap-4 items-center mb-4">
      <div class="w-full flex items-center gap-4">
        <UButton
          size="md"
          variant="ghost"
          color="primary"
          :icon="sensitive ? 'i-lucide-eye' : 'i-lucide-eye-off'"
          @click="toggleSensitive()"
        />
      </div>

      <StandingsFilterView />
    </div>

    <div
      v-if="store.loading"
      class="space-y-3 py-4"
    >
      <USkeleton class="h-8 w-full" />
      <USkeleton
        v-for="i in 20"
        :key="i"
        class="h-10 w-full"
      />
    </div>
    <StandingsTable
      v-else-if="store.standings.length"
      :standings="store.standings"
      :zones="store.zones"
      :sensitive="sensitive"
    />
    <USkeleton
      v-else
      class="w-full h-full"
    />
  </div>
</template>
