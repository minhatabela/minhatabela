<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useToggle } from '@vueuse/shared'
import { useStandings } from '../composables/useStandings'
import { useStandingsStore } from '../stores/standings.store'
import { useAuth } from '@/shared/composables/useAuth'
import { usePredictionsStore } from '@/features/predictions/stores/predictions.store'
import StandingsTable from './StandingsTable.vue'
import StandingsFilterView from './StandingsFilterView.vue'

const { load } = useStandings()
const store = useStandingsStore()
const { user } = useAuth()
const predictionsStore = usePredictionsStore()

const [sensitive, toggleSensitive] = useToggle()

const tableViewOptions = computed(() => {
  const options = [
    { label: 'Oficial', value: 'oficial' },
    {
      label: 'Simulada',
      value: 'simulada',
      disabled: !user.value && !predictionsStore.predictions.size
    }
  ]
  if (user.value) {
    options.push({ label: 'Oficial Simulada', value: 'oficial_simulada' })
  }
  return options
})

const tableView = ref(user.value ? 'oficial_simulada' : 'oficial')

const isNarrow = typeof window !== 'undefined' && window.innerWidth < 500

onMounted(() => load())
</script>

<template>
  <div class="w-full">
    <div class="mb-4 flex items-center gap-4">
      <div class="flex w-full items-center gap-4">
        <USelect
          v-model="tableView"
          :class="isNarrow ? 'w-1/2' : 'w-[25%]'"
          :items="tableViewOptions"
        />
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
      class="h-full w-full"
    />
  </div>
</template>
