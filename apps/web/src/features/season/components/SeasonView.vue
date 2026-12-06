<script lang="ts" setup>
import { computed, onMounted } from 'vue'
import type { SummaryTeam } from '@minhatabela/domain'
import { PromotionRouteEnum } from '@minhatabela/domain'
import { useSeason } from '../composables/useSeason'
import AdSlot from '@/shared/components/AdSlot.vue'
import ChampionHero from './ChampionHero.vue'
import HighlightsGrid from './HighlightsGrid.vue'
import ScheduleStrengthTable from './ScheduleStrengthTable.vue'
import ZoneSection from './ZoneSection.vue'
import SeasonTeamRow from './SeasonTeamRow.vue'
import NextSeasonGrid from './NextSeasonGrid.vue'

const { summary, loading, load } = useSeason()

onMounted(() => load())

const nextMatchLabel = computed(() => {
  const date = summary.value?.nextMatchDate
  if (!date) return null
  return new Intl.DateTimeFormat('pt-BR', {
    weekday: 'long',
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'America/Sao_Paulo'
  }).format(date)
})

const relegationMeta = (team: SummaryTeam) =>
  team.clinched ? 'Rebaixado' : 'Na zona, ainda pode escapar'

const routeLabel: Record<PromotionRouteEnum, string> = {
  [PromotionRouteEnum.DIRECT]: 'Acesso direto',
  [PromotionRouteEnum.PLAYOFF]: 'Acesso via playoff'
}

const cupFinalPending = computed(() => {
  if (!summary.value) return false
  const allZones = [
    ...summary.value.libertadoresGroups,
    ...summary.value.libertadoresPreliminary,
    ...summary.value.sudamericana
  ]
  return allZones.some(t =>
    t.zone.details.some(d => d.includes('finalista') || d.includes('Copa do Brasil'))
  )
})

const alertDescription = computed(() => {
  const parts: string[] = []
  if (!summary.value?.finished) {
    parts.push('As zonas refletem a tabela atual e são atualizadas a cada resultado.')
  }
  if (cupFinalPending.value) {
    parts.push(
      'A final da Copa do Brasil ainda vai definir campeão e vice, o que pode repassar vagas da Libertadores para a tabela.'
    )
  }
  return parts.join(' ')
})
</script>

<template>
  <div
    v-if="summary && !loading"
    class="flex flex-col gap-8"
  >
    <header class="flex flex-col gap-3">
      <p class="text-sm font-semibold uppercase tracking-widest text-primary">Brasileirão</p>
      <h1 class="font-display text-5xl uppercase leading-none text-highlighted sm:text-7xl">
        Resumo da temporada
      </h1>
      <UBadge
        v-if="summary.finished"
        label="Temporada encerrada"
        icon="i-lucide-circle-check"
        color="success"
        variant="subtle"
        class="w-fit rounded-full"
      />
      <div
        v-else
        class="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl bg-primary px-4 py-2.5 text-inverted"
      >
        <UIcon
          name="i-lucide-timer"
          class="size-5"
        />
        <span class="font-bold">Faltam {{ summary.remainingMatches }} jogos</span>
        <span
          v-if="nextMatchLabel"
          class="text-sm font-medium"
          >Próximo jogo: {{ nextMatchLabel }}</span
        >
      </div>
      <UAlert
        v-if="!summary.finished || cupFinalPending"
        icon="i-lucide-info"
        color="neutral"
        variant="subtle"
        :title="summary.finished ? 'Vagas ainda podem mudar' : 'Resumo provisório'"
        :description="alertDescription"
      />
    </header>

    <ChampionHero
      v-if="summary.champion"
      :champion="summary.champion"
      :runner-up="summary.libertadoresGroups.find(team => team.position === 2)"
      :finished="summary.finished"
    />

    <!-- Ad: after champion -->
    <AdSlot
      slot="4859929955"
      format="auto"
    />

    <div class="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <ZoneSection
        title="Libertadores"
        subtitle="Passe o mouse no número para ver o motivo de cada vaga"
        icon="i-lucide-star"
        accent="bg-success/15 text-success"
        :count="summary.libertadoresGroups.length + summary.libertadoresPreliminary.length"
      >
        <p class="mt-3 text-xs font-semibold uppercase tracking-wide text-muted">Fase de grupos</p>
        <ul class="divide-y divide-default">
          <SeasonTeamRow
            v-for="team in summary.libertadoresGroups"
            :key="team.teamId"
            :team="team"
          />
        </ul>
        <template v-if="summary.libertadoresPreliminary.length">
          <p class="mt-4 text-xs font-semibold uppercase tracking-wide text-muted">
            Fase preliminar
          </p>
          <ul class="divide-y divide-default">
            <SeasonTeamRow
              v-for="team in summary.libertadoresPreliminary"
              :key="team.teamId"
              :team="team"
            />
          </ul>
        </template>
      </ZoneSection>

      <ZoneSection
        title="Sul-Americana"
        icon="i-lucide-globe"
        accent="bg-info/15 text-info"
        :count="summary.sudamericana.length"
      >
        <ul class="divide-y divide-default">
          <SeasonTeamRow
            v-for="team in summary.sudamericana"
            :key="team.teamId"
            :team="team"
          />
        </ul>
      </ZoneSection>

      <ZoneSection
        title="Rebaixados"
        subtitle="Disputam a Série B na próxima temporada"
        icon="i-lucide-trending-down"
        accent="bg-error/15 text-error"
        :count="summary.relegated.length"
      >
        <ul class="divide-y divide-default">
          <SeasonTeamRow
            v-for="team in summary.relegated"
            :key="team.teamId"
            :team="team"
            :meta="summary.finished ? undefined : relegationMeta(team)"
          />
        </ul>
      </ZoneSection>

      <ZoneSection
        title="Subiram da Série B"
        icon="i-lucide-trending-up"
        accent="bg-primary/15 text-primary"
        :count="summary.promoted.length"
      >
        <ul
          v-if="summary.promoted.length"
          class="divide-y divide-default"
        >
          <li
            v-for="promotedTeam in summary.promoted"
            :key="promotedTeam.team.id"
            class="flex items-center gap-3 py-2"
          >
            <span
              class="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/20 text-xs font-bold text-highlighted"
              >{{ promotedTeam.divisionPosition }}º</span
            >
            <img
              class="size-7 shrink-0"
              :src="promotedTeam.team.emblem"
              :alt="promotedTeam.team.name"
            />
            <div class="flex flex-col min-w-0">
              <span class="font-semibold text-highlighted truncate">{{
                promotedTeam.team.name
              }}</span>
              <span class="text-xs text-muted">
                {{ promotedTeam.divisionPosition === 1 ? 'Campeão da Série B · ' : ''
                }}{{ routeLabel[promotedTeam.route] }}
              </span>
            </div>
          </li>
        </ul>
        <p
          v-else
          class="py-2 text-sm text-muted"
        >
          Os clubes que sobem ainda não foram definidos.
        </p>
      </ZoneSection>
    </div>

    <ScheduleStrengthTable />

    <!-- Ad: between IDT and highlights -->
    <AdSlot
      slot="7732350356"
      format="auto"
    />

    <HighlightsGrid
      :highlights="summary.highlights"
      :played-matches="summary.playedMatches"
    />

    <NextSeasonGrid
      v-if="summary.promoted.length"
      :teams="summary.nextSeason"
      :season="2027"
      :provisional="!summary.finished"
    />

    <UCard
      v-if="!summary.finished"
      variant="subtle"
    >
      <div class="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p class="font-semibold text-highlighted">Ainda dá tempo de simular</p>
          <p class="text-sm text-muted">
            Preencha os placares da última rodada e veja como fica a tabela final.
          </p>
        </div>
        <UButton
          to="/simular"
          trailing-icon="i-lucide-arrow-right"
          class="rounded-full"
          >Simular a última rodada</UButton
        >
      </div>
    </UCard>
  </div>
  <USkeleton
    v-else
    class="h-96 w-full"
  />
</template>
