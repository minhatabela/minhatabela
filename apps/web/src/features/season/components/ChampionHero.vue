<script setup lang="ts">
import { computed } from 'vue'
import type { SummaryTeam } from '@minhatabela/domain'

const {
  champion,
  runnerUp = undefined,
  finished
} = defineProps<{
  champion: SummaryTeam
  runnerUp?: SummaryTeam
  finished: boolean
}>()

const label = computed(() => {
  if (finished) return 'Campeão'
  if (champion.clinched) return 'Campeão antecipado'
  return 'Líder'
})

const lead = computed(() => (runnerUp ? champion.points - runnerUp.points : 0))

const stats = computed(() => [
  { label: 'Pontos', value: champion.points },
  { label: 'Campanha', value: `${champion.wins}V ${champion.draws}E ${champion.losses}D` },
  { label: 'Gols', value: `${champion.proGoals} : ${champion.conGoals}` },
  { label: 'Saldo', value: champion.diffGoals > 0 ? `+${champion.diffGoals}` : champion.diffGoals },
  { label: 'Aproveitamento', value: `${champion.perf}%` }
])
</script>

<template>
  <section
    class="relative overflow-hidden rounded-2xl border border-primary/30 bg-gradient-to-br from-primary/20 via-primary/5 to-transparent p-6 sm:p-8"
  >
    <UIcon
      name="i-lucide-trophy"
      class="pointer-events-none absolute -right-6 -top-6 size-48 text-primary/10"
    />
    <div class="relative flex flex-col gap-6 sm:flex-row sm:items-center">
      <img
        class="size-24 sm:size-28 shrink-0 drop-shadow-lg"
        :src="champion.emblem"
        :alt="champion.team"
      />
      <div class="flex flex-col gap-2">
        <UBadge
          :label="label"
          :icon="champion.clinched ? 'i-lucide-trophy' : 'i-lucide-flag'"
          :variant="champion.clinched ? 'solid' : 'subtle'"
          color="primary"
          class="w-fit rounded-full"
        />
        <h2 class="font-display text-5xl uppercase leading-none text-highlighted sm:text-7xl">
          {{ champion.team }}
        </h2>
        <p
          v-if="runnerUp"
          class="text-muted"
        >
          <template v-if="lead > 0">
            {{ lead }} {{ lead === 1 ? 'ponto' : 'pontos' }} à frente do {{ runnerUp.team }}
          </template>
          <template v-else>Empatado em pontos com o {{ runnerUp.team }}</template>
          <template v-if="!champion.clinched"> · o título ainda está em aberto</template>
        </p>
      </div>
    </div>
    <dl class="relative mt-6 grid grid-cols-2 gap-3 sm:grid-cols-5">
      <div
        v-for="stat in stats"
        :key="stat.label"
        class="rounded-xl bg-default/60 px-4 py-3 ring ring-default"
      >
        <dt class="text-xs uppercase tracking-wide text-muted">{{ stat.label }}</dt>
        <dd class="text-xl font-bold tabular-nums text-highlighted">{{ stat.value }}</dd>
      </div>
    </dl>
  </section>
</template>
