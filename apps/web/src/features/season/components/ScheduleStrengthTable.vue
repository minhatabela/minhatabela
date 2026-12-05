<script setup lang="ts">
import { ref, inject, onMounted } from 'vue'
import type { ScheduleStrengthResult } from '@minhatabela/domain'
import { scheduleStrengthRepoKey } from '@/shared/infra/providers'
import { useActiveSeason } from '@/shared/composables/useActiveSeason'

const repo = inject(scheduleStrengthRepoKey)!
const data = ref<ScheduleStrengthResult[]>([])
const loading = ref(true)

onMounted(async () => {
  const season = await useActiveSeason().load()
  data.value = await repo.get(season!)
  loading.value = false
})

function idtColor(idt: number): string {
  if (idt >= 0.6) return 'bg-red-500'
  if (idt >= 0.5) return 'bg-orange-400'
  if (idt >= 0.4) return 'bg-yellow-400'
  return 'bg-green-500'
}

function idtWidth(idt: number): string {
  return `${Math.round(idt * 100)}%`
}
</script>

<template>
  <section
    v-if="data.length > 0 || loading"
    class="flex flex-col gap-3"
  >
    <h3 class="text-lg font-bold text-highlighted">Dificuldade do calendário</h3>

    <div
      v-if="loading"
      class="space-y-2"
    >
      <USkeleton
        v-for="i in 10"
        :key="i"
        class="h-8 w-full"
      />
    </div>

    <UCard
      v-else
      variant="subtle"
    >
      <div class="overflow-x-auto">
        <table class="w-full text-left text-sm">
          <thead>
            <tr class="border-b border-default text-xs uppercase tracking-wider text-muted">
              <th class="py-2 pl-3 pr-1 font-medium">#</th>
              <th class="px-2 font-medium">Time</th>
              <th class="px-2 font-medium">IDT</th>
              <th class="hidden px-2 font-medium sm:table-cell">Restantes</th>
              <th class="hidden px-2 font-medium md:table-cell">Casa</th>
              <th class="hidden px-2 font-medium md:table-cell">Fora</th>
              <th class="hidden px-2 font-medium lg:table-cell">Mais difícil</th>
              <th class="hidden px-2 pr-3 font-medium lg:table-cell">Mais fácil</th>
            </tr>
          </thead>
          <tbody class="tabular-nums">
            <tr
              v-for="(row, i) in data"
              :key="row.teamId"
              class="border-t border-default/40"
            >
              <td class="py-2 pl-3 pr-1 text-xs text-muted">{{ i + 1 }}</td>
              <td class="px-2">
                <span class="flex items-center gap-2">
                  <img
                    :src="row.emblem"
                    :alt="row.team"
                    class="h-4 w-4"
                  />
                  <span class="text-[13px] font-medium">{{ row.team }}</span>
                </span>
              </td>
              <td class="px-2">
                <div class="flex items-center gap-2">
                  <div class="h-1.5 w-16 overflow-hidden rounded-full bg-elevated">
                    <div
                      class="h-full rounded-full transition-all duration-500"
                      :class="idtColor(row.idt)"
                      :style="{ width: idtWidth(row.idt) }"
                    ></div>
                  </div>
                  <span class="text-xs text-muted">{{ (row.idt * 100).toFixed(0) }}%</span>
                </div>
              </td>
              <td class="hidden px-2 text-xs text-muted sm:table-cell">
                {{ row.remainingMatches }}
              </td>
              <td class="hidden px-2 text-xs text-muted md:table-cell">{{ row.remainingHome }}</td>
              <td class="hidden px-2 text-xs text-muted md:table-cell">{{ row.remainingAway }}</td>
              <td class="hidden px-2 lg:table-cell">
                <span
                  v-if="row.hardestOpponent"
                  class="flex items-center gap-1.5"
                >
                  <img
                    :src="row.hardestOpponent.emblem"
                    :alt="row.hardestOpponent.team"
                    class="h-3.5 w-3.5"
                  />
                  <span class="text-xs text-muted">{{ row.hardestOpponent.team }}</span>
                </span>
              </td>
              <td class="hidden px-2 pr-3 lg:table-cell">
                <span
                  v-if="row.easiestOpponent"
                  class="flex items-center gap-1.5"
                >
                  <img
                    :src="row.easiestOpponent.emblem"
                    :alt="row.easiestOpponent.team"
                    class="h-3.5 w-3.5"
                  />
                  <span class="text-xs text-muted">{{ row.easiestOpponent.team }}</span>
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </UCard>
  </section>
</template>
