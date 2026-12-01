<script lang="ts" setup>
import { MatchSchema } from '~~/layers/shared/schemas/Match.schema'
import { TeamSchema } from '~~/layers/shared/schemas/Team.schema'
import type { Match } from '~~/layers/shared/entities/Match'
import { Standings } from '~~/layers/standings/domain/entities/Standings'
import { HomeAwayEnum } from '~~/layers/standings/application/enums/HomeAway.enum'
import { TurnReturnEnum } from '~~/layers/standings/application/enums/TurnReturn.enum'
import { SeasonQualificationSchema } from '~~/layers/standings/domain/schemas/QualificationRules.schema'
import { QualificationZonesService } from '~~/layers/standings/domain/services/QualificationZones.service'
import { QualifierKindEnum } from '~~/layers/standings/domain/enums/QualifierKind.enum'
import { PromotedTeamSchema } from '../../domain/schemas/PromotedTeam.schema'
import { PromotionRouteEnum } from '../../domain/enums/PromotionRoute.enum'
import { SeasonSummaryService } from '../../domain/services/SeasonSummary.service'
import type { SummaryTeam } from '../../domain/dtos/SeasonSummary.dto'

const { season } = defineProps<{ season: number }>()

const { data: raw } = await useAsyncData(`season/${season}`, async () => {
  const [matches, teams, qualification, promoted] = await Promise.all([
    $fetch('/api/partidas'),
    $fetch('/api/clubes'),
    $fetch('/api/qualificationRules', { query: { season } }),
    $fetch('/api/seasonPromotions', { query: { season } })
  ])
  return { matches, teams, qualification, promoted }
})

const matches = computed<Match[]>(() => MatchSchema.array().parse(raw.value?.matches ?? []))
const teams = computed(() => TeamSchema.array().parse(raw.value?.teams ?? []))
const qualification = computed(() =>
  raw.value ? SeasonQualificationSchema.parse(raw.value.qualification) : null
)
const promoted = computed(() => PromotedTeamSchema.array().parse(raw.value?.promoted ?? []))

const summary = computed(() => {
  if (!teams.value.length) return null

  const standings = new Standings(matches.value, teams.value, {
    homeAway: HomeAwayEnum.ALL,
    turnReturn: TurnReturnEnum.BOTH,
    peakRound: undefined
  }).getStandings()

  const rules = qualification.value?.rules ?? null

  return SeasonSummaryService.compute({
    standings,
    zones: QualificationZonesService.compute(
      standings,
      rules,
      qualification.value?.qualifiers ?? []
    ),
    matches: matches.value,
    promoted: promoted.value,
    relegationSlots: rules?.value.relegationSlots ?? 4
  })
})

const champion = summary.value?.champion
if (import.meta.dev) {
  defineOgImageComponent('MinhaTabela', {
    eyebrow: `Brasileirão ${season}`,
    title: 'Resumo da temporada',
    subtitle: champion
      ? `${champion.team} ${champion.clinched ? 'é o campeão brasileiro' : 'lidera o campeonato'}`
      : 'Campeão, vagas continentais, rebaixados e quem sobe',
    emblem: champion?.emblem ?? '',
    badge: champion ? (champion.clinched ? 'Campeão' : 'Líder') : ''
  })
}

const cupFinalPending = computed(() =>
  (qualification.value?.qualifiers ?? []).some(q => q.kind === QualifierKindEnum.CUP_FINALIST)
)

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
</script>

<template>
  <div
    v-if="summary"
    class="flex flex-col gap-8"
  >
    <header class="flex flex-col gap-3">
      <p class="text-sm font-semibold uppercase tracking-widest text-primary">
        Brasileirão {{ season }}
      </p>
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
        :description="
          [
            !summary.finished &&
              'As zonas refletem a tabela atual e são atualizadas a cada resultado.',
            cupFinalPending &&
              'A final da Copa do Brasil ainda vai definir campeão e vice, o que pode repassar vagas da Libertadores para a tabela.'
          ]
            .filter(Boolean)
            .join(' ')
        "
      />
    </header>

    <SeasonChampionHero
      v-if="summary.champion"
      :champion="summary.champion"
      :runner-up="summary.libertadoresGroups.find(team => team.position === 2)"
      :finished="summary.finished"
    />

    <div class="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <SeasonZoneSection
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
      </SeasonZoneSection>

      <SeasonZoneSection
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
      </SeasonZoneSection>

      <SeasonZoneSection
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
      </SeasonZoneSection>

      <SeasonZoneSection
        title="Subiram da Série B"
        :subtitle="`Estreiam na Série A ${season + 1}`"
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
      </SeasonZoneSection>
    </div>

    <SeasonHighlightsGrid
      :highlights="summary.highlights"
      :played-matches="summary.playedMatches"
    />

    <SeasonNextGrid
      v-if="summary.promoted.length"
      :teams="summary.nextSeason"
      :season="season + 1"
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
