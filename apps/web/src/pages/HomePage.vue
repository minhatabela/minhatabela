<script lang="ts" setup>
import { ref, onMounted, onUnmounted, inject, computed, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { useAuth } from '@/shared/composables/useAuth'
import { standingsRepoKey, seasonRepoKey } from '@/shared/infra/providers'
import type { StandingPosition, SeasonSummary } from '@minhatabela/domain'
import { HomeAwayEnum, TurnReturnEnum } from '@minhatabela/domain'
import CookieConsentBanner from '@/shared/components/CookieConsentBanner.vue'

const router = useRouter()
const { user } = useAuth()
const cookieConsent = ref(localStorage.getItem('consent') === 'true')
const standingsRepo = inject(standingsRepoKey)!
const seasonRepo = inject(seasonRepoKey)!

const season = ref<SeasonSummary>()
const loaded = ref(false)

const champion = computed(() => season.value?.champion)
const totalGoals = computed(() => season.value?.highlights?.totalGoals ?? 0)
const goalsPerMatch = computed(() => season.value?.highlights?.goalsPerMatch ?? 0)
const played = computed(() => season.value?.playedMatches ?? 0)

const animatedPlayed = ref(0)
const animatedGoals = ref(0)
const animatedGpm = ref(0)
const statsVisible = ref(false)
const statsRef = ref<HTMLElement>()

interface SimTeam {
  name: string
  emblem: string
  pts: number
}

interface SimMatch {
  home: string
  away: string
  homeGoals: number
  awayGoals: number
}

const SIM_MATCHES: SimMatch[] = [
  { home: 'Flamengo', away: 'Palmeiras', homeGoals: 2, awayGoals: 1 },
  { home: 'Corinthians', away: 'Santos', homeGoals: 0, awayGoals: 3 },
  { home: 'Cruzeiro', away: 'Vasco', homeGoals: 1, awayGoals: 1 },
  { home: 'Bahia', away: 'Grêmio', homeGoals: 2, awayGoals: 0 }
]

const BASE_TABLE: SimTeam[] = [
  { name: 'Palmeiras', emblem: '', pts: 75 },
  { name: 'Flamengo', emblem: '', pts: 73 },
  { name: 'Cruzeiro', emblem: '', pts: 70 },
  { name: 'Bahia', emblem: '', pts: 60 },
  { name: 'Santos', emblem: '', pts: 56 },
  { name: 'Corinthians', emblem: '', pts: 47 },
  { name: 'Vasco', emblem: '', pts: 46 },
  { name: 'Grêmio', emblem: '', pts: 44 }
]

const simTable = ref<SimTeam[]>(BASE_TABLE.map(t => ({ ...t })))
const simMatchIndex = ref(-1)
const simFilledHome = ref(false)
const simFilledAway = ref(false)
let simInterval: ReturnType<typeof setInterval> | undefined

function applyMatch(match: SimMatch, table: SimTeam[]) {
  const home = table.find(t => t.name === match.home)
  const away = table.find(t => t.name === match.away)
  if (!home || !away) return
  if (match.homeGoals > match.awayGoals) {
    home.pts += 3
  } else if (match.homeGoals < match.awayGoals) {
    away.pts += 3
  } else {
    home.pts += 1
    away.pts += 1
  }
}

function sortTable() {
  simTable.value = [...simTable.value].sort((a, b) => b.pts - a.pts)
}

function resetSim() {
  simTable.value = BASE_TABLE.map(t => ({ ...t }))
  simMatchIndex.value = -1
  simFilledHome.value = false
  simFilledAway.value = false
}

function startSimLoop() {
  let step = 0
  const totalSteps = SIM_MATCHES.length * 3 + 2

  simInterval = setInterval(() => {
    const matchIdx = Math.floor(step / 3)

    if (matchIdx >= SIM_MATCHES.length) {
      step++
      if (step >= totalSteps) {
        resetSim()
        step = 0
      }
      return
    }

    const phase = step % 3

    if (phase === 0) {
      simMatchIndex.value = matchIdx
      simFilledHome.value = false
      simFilledAway.value = false
    } else if (phase === 1) {
      simFilledHome.value = true
    } else {
      simFilledAway.value = true
      applyMatch(SIM_MATCHES[matchIdx]!, [...simTable.value])
      const t = simTable.value
      const match = SIM_MATCHES[matchIdx]!
      const home = t.find(x => x.name === match.home)
      const away = t.find(x => x.name === match.away)
      if (home && away) {
        if (match.homeGoals > match.awayGoals) home.pts += 3
        else if (match.homeGoals < match.awayGoals) away.pts += 3
        else {
          home.pts += 1
          away.pts += 1
        }
      }
      sortTable()
    }

    step++
  }, 900)
}

function animateCounter(
  from: number,
  to: number,
  duration: number,
  setter: (v: number) => void,
  decimals = 0
) {
  const start = performance.now()
  function step(now: number) {
    const elapsed = Math.min((now - start) / duration, 1)
    const eased = 1 - Math.pow(1 - elapsed, 3)
    const value = from + (to - from) * eased
    setter(decimals > 0 ? Math.round(value * 10 ** decimals) / 10 ** decimals : Math.round(value))
    if (elapsed < 1) requestAnimationFrame(step)
  }
  requestAnimationFrame(step)
}

let observer: IntersectionObserver | undefined

onMounted(async () => {
  if (user.value) {
    router.push('/simular')
    return
  }

  startSimLoop()

  try {
    const [, seasonData] = await Promise.all([
      standingsRepo.getWithZones(2026, {
        homeAway: HomeAwayEnum.ALL,
        turnReturn: TurnReturnEnum.BOTH
      }),
      seasonRepo.getSummary(2026)
    ])
    season.value = seasonData
    loaded.value = true

    // Fill emblems from real data
    const realStandings = (
      await standingsRepo.getWithZones(2026, {
        homeAway: HomeAwayEnum.ALL,
        turnReturn: TurnReturnEnum.BOTH
      })
    ).standings
    for (const team of simTable.value) {
      const real = realStandings.find(s => s.team === team.name)
      if (real) team.emblem = real.emblem
    }
    for (const team of BASE_TABLE) {
      const real = realStandings.find(s => s.team === team.name)
      if (real) team.emblem = real.emblem
    }
  } catch (e) {
    console.error('Failed to load:', e)
    loaded.value = true
  }

  await nextTick()

  observer = new IntersectionObserver(
    entries => {
      if (entries[0]?.isIntersecting && !statsVisible.value) {
        statsVisible.value = true
        animateCounter(0, played.value, 1200, v => (animatedPlayed.value = v))
        animateCounter(0, totalGoals.value, 1400, v => (animatedGoals.value = v))
        animateCounter(0, goalsPerMatch.value, 1000, v => (animatedGpm.value = v), 2)
      }
    },
    { threshold: 0.1 }
  )
  if (statsRef.value) observer.observe(statsRef.value)
})

onUnmounted(() => {
  observer?.disconnect()
  if (simInterval) clearInterval(simInterval)
})

const currentMatch = computed(() =>
  simMatchIndex.value >= 0 ? SIM_MATCHES[simMatchIndex.value] : undefined
)
const pastMatches = computed(() =>
  SIM_MATCHES.slice(0, simMatchIndex.value).map(m => ({
    ...m,
    label: `${m.home} ${m.homeGoals} × ${m.awayGoals} ${m.away}`
  }))
)
</script>

<template>
  <div>
    <!-- Banner campeão -->
    <div
      v-if="champion?.clinched"
      class="flex items-center justify-center gap-2 bg-primary/5 px-4 py-2 text-center text-sm"
    >
      <UIcon
        name="i-lucide-trophy"
        class="text-primary"
      />
      <span>
        Temporada 2026 encerrada —
        <strong class="text-highlighted">{{ champion.team }}</strong> campeão com
        {{ champion.points }} pontos
      </span>
      <RouterLink
        to="/temporada"
        class="ml-1 text-primary hover:underline"
      >
        Ver resumo →
      </RouterLink>
    </div>

    <!-- Hero -->
    <section class="reveal relative overflow-hidden px-8 pb-6 pt-16 text-center sm:pt-24 lg:px-0">
      <div class="hero-glow pointer-events-none absolute inset-0 -z-10"></div>
      <h1 class="font-display text-6xl uppercase leading-[0.95] tracking-tight sm:text-8xl">
        Simule o<br />
        <span class="text-primary">Brasileirão</span>
      </h1>
      <p class="mx-auto mt-6 max-w-lg text-lg text-muted">
        Preencha os placares rodada a rodada e veja a classificação mudar na hora.
      </p>
      <div class="mt-8 flex items-center justify-center gap-4">
        <UButton
          to="/simular"
          size="xl"
          >Começar a simular</UButton
        >
        <UButton
          to="/temporada"
          variant="outline"
          color="neutral"
          size="xl"
        >
          Ver temporada
        </UButton>
      </div>
    </section>

    <!-- Simulação interativa (OXC-style grid) -->
    <section class="reveal sim-section overflow-clip">
      <div class="mx-auto grid max-w-5xl divide-x divide-zinc-800 md:grid-cols-2">
        <!-- Esquerda: Mini tabela -->
        <div class="flex flex-col p-8 sm:p-10">
          <TransitionGroup
            name="team-move"
            tag="div"
            class="flex flex-col"
          >
            <div
              v-for="(team, i) in simTable"
              :key="team.name"
              class="flex items-center gap-3 border-b border-zinc-800/40 py-2 transition-all duration-500"
            >
              <span class="w-4 text-right text-xs tabular-nums text-zinc-600">{{ i + 1 }}</span>
              <img
                v-if="team.emblem"
                :src="team.emblem"
                :alt="team.name"
                class="h-4 w-4"
              />
              <span
                v-else
                class="h-4 w-4 rounded-full bg-zinc-800"
              ></span>
              <span class="flex-1 text-sm text-zinc-300">{{ team.name }}</span>
              <span class="text-sm font-semibold tabular-nums text-zinc-100">{{ team.pts }}</span>
            </div>
          </TransitionGroup>
        </div>

        <!-- Direita: Cards de partida em loop -->
        <div class="flex flex-col justify-center gap-3 p-8 sm:p-10">
          <div
            v-for="(match, i) in SIM_MATCHES"
            :key="'sim-' + i"
            class="flex items-center gap-3 rounded-lg border px-4 py-3 transition-all duration-300"
            :class="
              i < simMatchIndex
                ? 'border-zinc-800/40 bg-transparent'
                : i === simMatchIndex
                  ? 'border-zinc-700 bg-zinc-900/60'
                  : 'border-zinc-800/20 bg-transparent opacity-40'
            "
          >
            <div class="flex flex-1 items-center justify-end gap-2">
              <span
                class="text-sm"
                :class="i <= simMatchIndex ? 'text-zinc-200' : 'text-zinc-600'"
                >{{ match.home }}</span
              >
              <img
                v-if="BASE_TABLE.find(t => t.name === match.home)?.emblem"
                :src="BASE_TABLE.find(t => t.name === match.home)!.emblem"
                class="h-5 w-5"
              />
            </div>
            <div class="flex items-center gap-2 font-mono tabular-nums">
              <span
                class="grid h-8 w-8 place-items-center rounded border text-sm transition-all duration-300"
                :class="
                  i < simMatchIndex || (i === simMatchIndex && simFilledHome)
                    ? 'border-zinc-700 bg-zinc-800 text-white'
                    : 'border-zinc-800 bg-zinc-900 text-zinc-700'
                "
              >
                {{
                  i < simMatchIndex || (i === simMatchIndex && simFilledHome)
                    ? match.homeGoals
                    : '·'
                }}
              </span>
              <span class="text-xs text-zinc-600">×</span>
              <span
                class="grid h-8 w-8 place-items-center rounded border text-sm transition-all duration-300"
                :class="
                  i < simMatchIndex || (i === simMatchIndex && simFilledAway)
                    ? 'border-zinc-700 bg-zinc-800 text-white'
                    : 'border-zinc-800 bg-zinc-900 text-zinc-700'
                "
              >
                {{
                  i < simMatchIndex || (i === simMatchIndex && simFilledAway)
                    ? match.awayGoals
                    : '·'
                }}
              </span>
            </div>
            <div class="flex flex-1 items-center gap-2">
              <img
                v-if="BASE_TABLE.find(t => t.name === match.away)?.emblem"
                :src="BASE_TABLE.find(t => t.name === match.away)!.emblem"
                class="h-5 w-5"
              />
              <span
                class="text-sm"
                :class="i <= simMatchIndex ? 'text-zinc-200' : 'text-zinc-600'"
                >{{ match.away }}</span
              >
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Stats -->
    <section
      ref="statsRef"
      class="reveal border-y border-default px-8 py-20 lg:px-0"
    >
      <h2 class="text-3xl font-bold tracking-tight sm:text-4xl">Brasileirão 2026 em números</h2>
      <div class="mt-12 grid grid-cols-2 gap-x-8 gap-y-12 sm:grid-cols-4">
        <div>
          <p class="font-display text-5xl tabular-nums text-highlighted sm:text-7xl">
            {{ statsVisible ? animatedPlayed : 0 }}
          </p>
          <p class="mt-2 text-sm text-muted">jogos realizados</p>
        </div>
        <div>
          <p class="font-display text-5xl tabular-nums text-highlighted sm:text-7xl">
            {{ statsVisible ? animatedGoals : 0 }}
          </p>
          <p class="mt-2 text-sm text-muted">gols marcados</p>
        </div>
        <div>
          <p class="font-display text-5xl tabular-nums text-highlighted sm:text-7xl">
            {{ statsVisible ? animatedGpm : 0 }}
          </p>
          <p class="mt-2 text-sm text-muted">gols por jogo</p>
        </div>
        <div>
          <p class="font-display text-5xl tabular-nums text-highlighted sm:text-7xl">20</p>
          <p class="mt-2 text-sm text-muted">clubes da Série A</p>
        </div>
      </div>
    </section>

    <!-- Features bento -->
    <section class="reveal features-dark px-8 py-20 lg:px-0">
      <div class="text-center">
        <h2 class="text-3xl font-bold tracking-tight text-white sm:text-4xl">
          Tudo o que você precisa em um só lugar
        </h2>
        <p class="mx-auto mt-4 max-w-lg text-zinc-400">
          Simulação, classificação, zonas e resumo — atualizados a cada resultado.
        </p>
      </div>
      <div class="mt-14 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <div class="reveal-child bento-card col-span-1 lg:col-span-2">
          <div class="flex items-start gap-3">
            <div class="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-primary/10">
              <UIcon
                name="i-lucide-pencil"
                class="text-lg text-primary"
              />
            </div>
            <div>
              <h3 class="text-lg font-semibold text-white">Preencha os placares</h3>
              <p class="mt-1 text-sm leading-relaxed text-zinc-400">
                Escolha uma rodada e palpite os 10 jogos. A tabela recalcula na hora — pontos, saldo
                de gols e posição mudam conforme você preenche. Navegue pelas 38 rodadas.
              </p>
            </div>
          </div>
        </div>
        <div class="reveal-child bento-card">
          <div class="flex items-start gap-3">
            <div class="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-primary/10">
              <UIcon
                name="i-lucide-layers"
                class="text-lg text-primary"
              />
            </div>
            <div>
              <h3 class="text-lg font-semibold text-white">Zonas de classificação</h3>
              <p class="mt-1 text-sm leading-relaxed text-zinc-400">
                Libertadores, pré-Libertadores, Sul-Americana e rebaixamento. Vagas da Copa do
                Brasil são repassadas automaticamente.
              </p>
            </div>
          </div>
        </div>
        <div class="reveal-child bento-card">
          <div class="flex items-start gap-3">
            <div class="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-primary/10">
              <UIcon
                name="i-lucide-trophy"
                class="text-lg text-primary"
              />
            </div>
            <div>
              <h3 class="text-lg font-semibold text-white">Resumo da temporada</h3>
              <p class="mt-1 text-sm leading-relaxed text-zinc-400">
                Campeão, melhor ataque, melhor defesa, maior goleada, times promovidos. Tudo
                calculado a partir dos resultados oficiais.
              </p>
            </div>
          </div>
        </div>
        <div class="reveal-child bento-card">
          <div class="flex items-start gap-3">
            <div class="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-primary/10">
              <UIcon
                name="i-lucide-cloud"
                class="text-lg text-primary"
              />
            </div>
            <div>
              <h3 class="text-lg font-semibold text-white">Salve seus palpites</h3>
              <p class="mt-1 text-sm leading-relaxed text-zinc-400">
                Faça login com Google e seus palpites ficam salvos. Acesse de qualquer dispositivo
                sem perder nada.
              </p>
            </div>
          </div>
        </div>
        <div class="reveal-child bento-card">
          <div class="flex items-start gap-3">
            <div class="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-primary/10">
              <UIcon
                name="i-lucide-sliders-horizontal"
                class="text-lg text-primary"
              />
            </div>
            <div>
              <h3 class="text-lg font-semibold text-white">Filtre a tabela</h3>
              <p class="mt-1 text-sm leading-relaxed text-zinc-400">
                Veja a classificação só com jogos em casa, fora, turno, returno ou até uma rodada
                específica.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- CTA dark -->
    <section class="reveal cta-dark">
      <div class="relative overflow-hidden px-8 py-24 sm:px-16 sm:py-32">
        <div class="cta-glow pointer-events-none absolute inset-0 -z-10"></div>
        <div class="mx-auto max-w-3xl text-center">
          <p class="text-sm font-medium uppercase tracking-widest text-primary">
            Brasileirão Série A 2026
          </p>
          <h2 class="mt-4 font-display text-5xl uppercase leading-[0.95] text-white sm:text-7xl">
            Sua simulação<br />começa aqui
          </h2>
          <p class="mx-auto mt-6 max-w-md text-lg text-zinc-400">
            20 clubes. 38 rodadas. 380 jogos. Preencha os placares e descubra quem leva o título.
          </p>
          <div class="mt-10 flex items-center justify-center gap-4">
            <UButton
              to="/simular"
              size="xl"
              >Começar a simular</UButton
            >
            <UButton
              to="/temporada"
              variant="outline"
              color="neutral"
              size="xl"
              class="border-zinc-700 text-zinc-300 hover:bg-zinc-800"
            >
              Ver temporada
            </UButton>
          </div>
        </div>
      </div>
    </section>

    <Teleport to="body">
      <CookieConsentBanner
        v-if="!cookieConsent"
        @accepted="cookieConsent = true"
      />
    </Teleport>
  </div>
</template>

<style scoped>
.hero-glow {
  background: radial-gradient(
    ellipse 60% 50% at 50% 60%,
    rgba(132, 204, 22, 0.08) 0%,
    transparent 70%
  );
}

.sim-section {
  border-top: 1px solid rgba(255, 255, 255, 0.04);
  border-bottom: 1px solid rgba(255, 255, 255, 0.04);
  background: #0c0c0f;
  margin-left: calc(-50vw + 50%);
  margin-right: calc(-50vw + 50%);
  min-height: 28rem;
}

.features-dark {
  background: #0c0c0f;
  margin-left: calc(-50vw + 50%);
  margin-right: calc(-50vw + 50%);
  padding-left: max(2rem, calc(50vw - 700px));
  padding-right: max(2rem, calc(50vw - 700px));
}

.bento-card {
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 1rem;
  padding: 1.5rem;
  background: rgba(255, 255, 255, 0.03);
  transition:
    background 0.2s ease,
    border-color 0.2s ease;
}
.bento-card:hover {
  background: rgba(255, 255, 255, 0.06);
  border-color: rgba(132, 204, 22, 0.2);
}

.cta-dark {
  margin-left: calc(-50vw + 50%);
  margin-right: calc(-50vw + 50%);
  background: #0c0c0f;
  border-top: 1px solid rgba(255, 255, 255, 0.04);
}
.cta-glow {
  background:
    radial-gradient(ellipse 60% 50% at 50% 100%, rgba(132, 204, 22, 0.1) 0%, transparent 60%),
    radial-gradient(ellipse 40% 30% at 50% 0%, rgba(132, 204, 22, 0.05) 0%, transparent 50%);
}

.team-move-move {
  transition: transform 0.6s cubic-bezier(0.22, 1, 0.36, 1);
}
</style>

<style>
@media (prefers-reduced-motion: no-preference) {
  .reveal {
    opacity: 0;
    transform: translateY(24px);
    transition:
      opacity 0.7s cubic-bezier(0.22, 1, 0.36, 1),
      transform 0.7s cubic-bezier(0.22, 1, 0.36, 1);
  }
  .reveal.visible {
    opacity: 1;
    transform: none;
  }
  .reveal-child {
    opacity: 0;
    transform: translateY(16px);
    transition:
      opacity 0.5s cubic-bezier(0.22, 1, 0.36, 1),
      transform 0.5s cubic-bezier(0.22, 1, 0.36, 1);
  }
  .reveal-child.visible {
    opacity: 1;
    transform: none;
  }
}
</style>

<script lang="ts">
export default {
  mounted() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      document.querySelectorAll('.reveal, .reveal-child').forEach(el => el.classList.add('visible'))
      return
    }
    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible')
            const children = entry.target.querySelectorAll('.reveal-child')
            children.forEach((child, i) => {
              setTimeout(() => child.classList.add('visible'), i * 100)
            })
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.1, rootMargin: '0px 0px -8% 0px' }
    )
    document.querySelectorAll('.reveal').forEach(el => observer.observe(el))
  }
}
</script>
