<script lang="ts" setup>
import { ref, computed } from 'vue'
import { usePredictionsStore } from '../stores/predictions.store'
import type { MatchResponse } from '@/shared/infra/HttpMatch.repository'

const { match } = defineProps<{
  match: MatchResponse
}>()

const emit = defineEmits<{
  (event: 'assignAwayWin' | 'assignHomeWin' | 'declareDraw' | 'clearPrediction'): void
}>()

const confirm = ref(false)
const store = usePredictionsStore()

const predictedMatch = computed(() => store.findPrediction(match.id))

const popoverMode = computed(() =>
  typeof window !== 'undefined' && window.innerWidth < 767 ? ('click' as const) : ('hover' as const)
)

function clearPrediction() {
  emit('clearPrediction')
  confirm.value = false
}
</script>

<template>
  <div>
    <UPopover :mode="popoverMode">
      <UIcon
        name="i-lucide-more-horizontal"
        class="cursor-pointer"
      />
      <template #content>
        <div class="flex flex-col">
          <span
            class="flex cursor-pointer items-center gap-2 px-4 py-2 dark:hover:bg-slate-700 hover:bg-slate-100"
            @click="emit('assignHomeWin')"
          >
            <img
              class="h-6 w-6"
              :src="match.homeTeam.emblem"
              alt=""
            />
            {{ match.homeTeam.name }} vence
          </span>
          <span
            class="flex cursor-pointer items-center gap-2 px-4 py-2 dark:hover:bg-slate-700 hover:bg-slate-100"
            @click="emit('assignAwayWin')"
          >
            <img
              class="h-6 w-6"
              :src="match.awayTeam.emblem"
              alt=""
            />
            {{ match.awayTeam.name }} vence
          </span>
          <span
            class="flex cursor-pointer items-center gap-2 px-4 py-2 dark:hover:bg-slate-700 hover:bg-slate-100"
            @click="emit('declareDraw')"
          >
            <UIcon
              name="i-lucide-minus"
              size="24"
            />
            Empate
          </span>
          <USeparator
            v-if="predictedMatch"
            class="py-1"
          />
          <span
            v-if="!confirm && predictedMatch"
            class="flex cursor-pointer items-center gap-2 px-4 py-2 text-red-500 dark:hover:bg-slate-700 hover:bg-slate-100"
            @click="confirm = true"
          >
            <UIcon
              name="i-lucide-trash-2"
              size="24"
            />
            Limpar simulação
          </span>
          <span
            v-if="confirm"
            class="flex cursor-pointer items-center gap-2 px-4 py-2 text-amber-500 dark:hover:bg-slate-700 hover:bg-slate-100"
            @click="clearPrediction"
          >
            <UIcon
              name="i-lucide-alert-circle"
              size="24"
            />
            Confirmar
          </span>
        </div>
      </template>
    </UPopover>
  </div>
</template>
