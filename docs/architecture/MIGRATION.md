# Minhatabela: Clean Architecture Migration

## Stack

| Camada   | Tecnologia                        | Notas                                         |
| -------- | --------------------------------- | --------------------------------------------- |
| Frontend | Vue 3 + Vite + vue-router + Pinia | SPA com prerender (`/`, `/temporada`)         |
| UI       | @nuxt/ui (standalone Vue package) | Mantém design system atual                    |
| Backend  | Hono (Cloudflare Workers)         | API REST + Workers agendados                  |
| ORM      | Drizzle ORM                       | Type-safe, edge-compatible, zero deps nativas |
| Database | Supabase Postgres                 | Mantém infra existente                        |
| Auth     | Supabase Auth (via backend)       | Frontend recebe JWT, backend valida           |
| Monorepo | Turborepo + npm workspaces        | 3 packages: domain, api, web                  |

## Decisoes arquiteturais

1. **Maxima logica no backend.** Frontend e thin client. Standings, filtros, season summary, qualification zones: tudo computado na API. Frontend recebe dados prontos para renderizar.
2. **Repository pattern no frontend.** Stores NAO chamam API. Stores sao estado reativo puro. Composables orquestram: chamam repository (infra) e alimentam store.
3. **Sem admin.** Paginas Generate e Matches removidas. Atualizacao de placares via Worker automatizado.
4. **Workers para cron e LLM.** Hono roda em Cloudflare Workers nativamente. Scheduled Workers para sync de placares. Service bindings para chamar LLMs (Workers AI ou API externa).
5. **Drizzle ORM.** Lightweight, funciona em edge/Workers, schema-first com migracao, queries type-safe. Conecta direto no Postgres do Supabase via connection string.
6. **Sem null.** Usar `undefined` em toda a codebase. Sem inline types. String keys = Enum.

---

## Estrutura do monorepo

```
minhatabela/
├── packages/
│   └── domain/                          # @minhatabela/domain
│       ├── package.json
│       ├── tsconfig.json
│       ├── entities/
│       │   ├── Match.ts
│       │   ├── Team.ts
│       │   ├── Venue.ts                 # renomear Vanue → Venue
│       │   └── PredictedMatch.ts
│       ├── services/
│       │   ├── StandingsComputer.ts     # calcula classificacao a partir de matches + teams + filtros
│       │   ├── QualificationZones.service.ts
│       │   └── SeasonSummary.service.ts
│       ├── factories/
│       │   ├── HomeAwayMatches.factory.ts
│       │   ├── TurnReturnMatches.factory.ts
│       │   └── PeakRoundMatches.factory.ts
│       ├── values/
│       │   ├── Position.ts
│       │   └── QualificationRules.ts
│       ├── validators/
│       │   ├── PositionValidator.ts
│       │   └── QualificationRulesValidator.ts
│       ├── enums/
│       │   ├── HomeAway.enum.ts
│       │   ├── TurnReturn.enum.ts
│       │   ├── TableView.enum.ts
│       │   ├── QualifierKind.enum.ts
│       │   ├── PromotionRoute.enum.ts
│       │   └── StandingPositionColor.enum.ts
│       ├── dtos/
│       │   ├── StandingPosition.dto.ts
│       │   ├── QualificationZone.dto.ts
│       │   ├── Qualifier.dto.ts
│       │   ├── StandingsFilters.dto.ts
│       │   ├── SeasonSummary.dto.ts
│       │   └── PromotedTeam.dto.ts
│       ├── ports/
│       │   ├── IMatchRepository.ts
│       │   ├── ITeamRepository.ts
│       │   ├── IPredictionRepository.ts
│       │   ├── IQualificationRepository.ts
│       │   ├── IPromotionRepository.ts
│       │   └── IVenueRepository.ts
│       ├── helpers/
│       │   └── Validatable.abstract.ts
│       └── __tests__/
│
├── apps/
│   ├── api/                             # @minhatabela/api
│   │   ├── package.json
│   │   ├── wrangler.toml
│   │   ├── drizzle.config.ts
│   │   ├── src/
│   │   │   ├── index.ts                 # Hono app entry
│   │   │   ├── db/
│   │   │   │   ├── schema.ts            # Drizzle schema (clube, partida, simulacao, etc.)
│   │   │   │   ├── client.ts            # Drizzle client factory
│   │   │   │   └── migrations/
│   │   │   ├── routes/
│   │   │   │   ├── matches.route.ts
│   │   │   │   ├── standings.route.ts
│   │   │   │   ├── predictions.route.ts
│   │   │   │   ├── season.route.ts
│   │   │   │   └── teams.route.ts
│   │   │   ├── repositories/
│   │   │   │   ├── DrizzleMatch.repository.ts
│   │   │   │   ├── DrizzleTeam.repository.ts
│   │   │   │   ├── DrizzlePrediction.repository.ts
│   │   │   │   ├── DrizzleQualification.repository.ts
│   │   │   │   └── DrizzlePromotion.repository.ts
│   │   │   ├── middleware/
│   │   │   │   └── auth.middleware.ts    # Valida Supabase JWT
│   │   │   ├── schemas/                 # Zod request/response validation
│   │   │   │   ├── standings.schema.ts
│   │   │   │   ├── predictions.schema.ts
│   │   │   │   └── matches.schema.ts
│   │   │   └── workers/
│   │   │       ├── sync-results.worker.ts   # Cron: busca placares externos
│   │   │       └── llm.worker.ts            # On-demand: chamadas LLM
│   │   └── __tests__/
│   │
│   └── web/                             # @minhatabela/web
│       ├── package.json
│       ├── vite.config.ts
│       ├── index.html
│       ├── src/
│       │   ├── main.ts                  # App bootstrap
│       │   ├── App.vue
│       │   ├── router.ts               # Vue Router + guards
│       │   ├── providers.ts            # Provide/inject repositories
│       │   ├── features/
│       │   │   ├── standings/
│       │   │   │   ├── components/
│       │   │   │   │   ├── StandingsView.vue
│       │   │   │   │   ├── StandingsTable.vue
│       │   │   │   │   ├── StandingsFilter.vue
│       │   │   │   │   ├── PositionBadge.vue
│       │   │   │   │   └── TeamCell.vue
│       │   │   │   ├── composables/
│       │   │   │   │   └── useStandings.ts    # orquestra repo → store
│       │   │   │   └── stores/
│       │   │   │       └── standings.store.ts  # estado reativo puro
│       │   │   ├── predictions/
│       │   │   │   ├── components/
│       │   │   │   │   ├── PredictionsView.vue
│       │   │   │   │   ├── PredictionCard.vue
│       │   │   │   │   ├── OfficialResultCard.vue
│       │   │   │   │   └── RoundPagination.vue
│       │   │   │   ├── composables/
│       │   │   │   │   └── usePredictions.ts
│       │   │   │   └── stores/
│       │   │   │       └── predictions.store.ts
│       │   │   └── season/
│       │   │       ├── components/
│       │   │       │   ├── SeasonView.vue
│       │   │       │   ├── ChampionHero.vue
│       │   │       │   ├── HighlightsGrid.vue
│       │   │       │   ├── ZoneSection.vue
│       │   │       │   └── NextSeasonGrid.vue
│       │   │       └── composables/
│       │   │           └── useSeason.ts
│       │   ├── shared/
│       │   │   ├── components/
│       │   │   │   ├── TeamBadge.vue
│       │   │   │   ├── SyncBadge.vue
│       │   │   │   ├── LoginButton.vue
│       │   │   │   ├── UserDisplay.vue
│       │   │   │   ├── RoundPicker.vue
│       │   │   │   └── CookieConsentBanner.vue
│       │   │   ├── composables/
│       │   │   │   └── useAuth.ts
│       │   │   └── infra/
│       │   │       ├── ApiClient.ts            # fetch wrapper tipado
│       │   │       ├── HttpMatch.repository.ts
│       │   │       ├── HttpStandings.repository.ts
│       │   │       ├── HttpPrediction.repository.ts
│       │   │       └── HttpSeason.repository.ts
│       │   ├── pages/
│       │   │   ├── HomePage.vue
│       │   │   ├── SimulatorPage.vue
│       │   │   └── SeasonPage.vue
│       │   ├── layouts/
│       │   │   └── DefaultLayout.vue
│       │   ├── plugins/
│       │   │   └── posthog.ts
│       │   └── assets/
│       │       └── css/main.css
│       └── __tests__/
│
├── turbo.json
├── package.json
└── tsconfig.base.json
```

---

## Backend: Sem use cases

Nao usamos use cases como camada separada. As routes chamam repositories + domain services diretamente.
Se a orquestracao ficar complexa demais numa route, extrair para um service no domain package.

## API Routes

Cada route e um handler Hono que:

1. Valida input com Zod
2. Chama repositories (Drizzle)
3. Chama domain services quando precisa computar
4. Retorna response tipada

```
GET  /api/standings?season=2026&view=oficial&homeAway=all&turnReturn=both&peakRound=
     Route: standings.route.ts
     Faz:  matchRepo.findBySeason → teamRepo.findActive → StandingsComputer.compute
           → qualificationRepo.findRules → QualificationZonesService.compute
     Response: { standings: StandingPosition[], zones: QualificationZone[] }

GET  /api/matches?season=2026&round=1
     Route: matches.route.ts
     Faz:  matchRepo.findBySeason (+ filtro round se presente)
     Response: Match[]

GET  /api/season/summary?season=2026
     Route: season.route.ts
     Faz:  matchRepo + teamRepo + qualificationRepo + promotionRepo
           → StandingsComputer → QualificationZonesService → SeasonSummaryService
     Response: SeasonSummary

GET  /api/teams?season=2026
     Route: teams.route.ts
     Faz:  teamRepo.findActive()
     Response: Team[]

GET  /api/predictions?season=2026       [auth required]
     Route: predictions.route.ts
     Faz:  predictionRepo.findByUser(userId, season)
     Response: PredictedMatch[]

PUT  /api/predictions/:matchId          [auth required]
     Route: predictions.route.ts
     Faz:  predictionRepo.upsert({ userId, matchId, homeGoals, awayGoals })
     Body: { homeGoals: number, awayGoals: number }
     Response: { id: string }

DELETE /api/predictions/:id             [auth required]
     Route: predictions.route.ts
     Faz:  predictionRepo.deleteByIdAndUser(id, userId)
     Response: 204
```

---

## Repository Ports (packages/domain/ports/)

```typescript
interface IMatchRepository {
  findBySeason(season: number): Promise<Match[]>
  findBySeasonAndRound(season: number, round: number): Promise<Match[]>
  updateResults(updates: MatchResultUpdate[]): Promise<void>
}

interface ITeamRepository {
  findActive(): Promise<Team[]>
}

interface IPredictionRepository {
  findByUser(userId: string, season: number): Promise<PredictedMatch[]>
  upsert(prediction: PredictionInput): Promise<{ id: string }>
  deleteByIdAndUser(id: string, userId: string): Promise<void>
}

interface IQualificationRepository {
  findRulesBySeason(season: number): Promise<QualificationRules | undefined>
  findQualifiersBySeason(season: number): Promise<Qualifier[]>
}

interface IPromotionRepository {
  findBySeason(season: number): Promise<PromotedTeam[]>
}
```

---

## Frontend: Repository Pattern

O frontend tem seu proprio conjunto de repositories que falam HTTP com o backend.
Stores NUNCA chamam API. O fluxo e:

```
Page mount → composable → repository (infra) → API → response
                                                  ↓
                              composable → store.setState(data)
                                                  ↓
                              component ← store (reativo)
```

### Exemplo concreto: useStandings composable

```typescript
// composables/useStandings.ts
export function useStandings(matchRepository: IMatchRepository) {
  const store = useStandingsStore()

  async function load(season: number) {
    const { standings, zones } = await standingsRepository.getWithZones({
      season,
      view: store.view,
      homeAway: store.filters.homeAway,
      turnReturn: store.filters.turnReturn,
      peakRound: store.filters.peakRound
    })
    store.setStandings(standings)
    store.setZones(zones)
  }

  async function applyFilters() {
    await load(2026)
  }

  return { load, applyFilters }
}
```

### Stores: estado reativo puro

```typescript
// stores/standings.store.ts
export const useStandingsStore = defineStore('standings', () => {
  const standings = ref<StandingPosition[]>([])
  const zones = ref<QualificationZone[]>([])
  const view = ref(TableViewEnum.OFICIAL)
  const filters = ref<StandingsFiltersDto>({
    homeAway: HomeAwayEnum.ALL,
    turnReturn: TurnReturnEnum.BOTH,
    peakRound: undefined
  })

  function setStandings(data: StandingPosition[]) {
    standings.value = data
  }
  function setZones(data: QualificationZone[]) {
    zones.value = data
  }
  function setView(v: TableViewEnum) {
    view.value = v
  }
  function setFilters(f: Partial<StandingsFiltersDto>) {
    Object.assign(filters.value, f)
  }

  return { standings, zones, view, filters, setStandings, setZones, setView, setFilters }
})
```

---

## Drizzle Schema (apps/api/src/db/schema.ts)

Mapeia as tabelas existentes do Supabase:

```
clube         → teams table        (id, nome_popular, escudo, archived)
partida       → matches table      (id, temporada, mandante, visitante, sede, rodada, data, gols_mandante, gols_visitante)
simulacao     → predictions table  (id, user_id, partida, gols_mandante, gols_visitante)
sede          → venues table       (id, nome)
season_qualification → rules       (temporada, libertadores_group_slots, ...)
season_qualifier     → qualifiers  (team, kind)
season_promotion     → promotions  (team, division_position, route)
```

Drizzle introspect (`drizzle-kit pull`) gera o schema a partir do banco existente.

---

## Workers (Cloudflare)

Hono suporta Workers nativamente. Um unico Worker pode expor:

1. **fetch handler** (API HTTP) — o app Hono principal
2. **scheduled handler** (Cron Triggers) — sync de placares
3. **queue handler** (Cloudflare Queues) — LLM jobs

```typescript
// src/index.ts
export default {
  fetch: app.fetch,

  async scheduled(event: ScheduledEvent, env: Env) {
    const matchRepo = new DrizzleMatchRepository(env.DB)
    const resultsClient = new EspnResultsClient()
    await syncMatchResults(matchRepo, resultsClient)
  },

  async queue(batch: MessageBatch<LlmJob>, env: Env) {
    for (const msg of batch.messages) {
      const result = await runLlmJob(env.AI, msg.body)
      msg.ack()
    }
  }
}
```

No `wrangler.toml`:

```toml
[triggers]
crons = ["0 */6 * * *"]

[[queues.consumers]]
queue = "llm-jobs"
```

---

## O que e removido

| Item                                                      | Motivo                                  |
| --------------------------------------------------------- | --------------------------------------- |
| `layers/sumula/` inteiro                                  | Admin removido                          |
| `server/api/createMatches.post.ts`                        | Admin                                   |
| `server/api/seasonMatches.ts`                             | Admin                                   |
| `server/api/sedes.ts`                                     | Nao precisa no frontend sem admin       |
| `server/api/allTeams.ts`                                  | Idem                                    |
| `app/middleware/auth.ts` (admin check)                    | Sem paginas admin                       |
| `app/pages/Generate.vue` referencia em routeRules         | Admin                                   |
| `app/pages/Matches.vue` referencia em routeRules          | Admin                                   |
| Observer pattern (`UpdateLocal/RemoteObserver`)           | Substituido por composable → repository |
| `$fetch` / `useAsyncData`                                 | Substituido por repository HTTP         |
| `@nuxtjs/supabase` no frontend                            | Auth via Supabase JS client direto      |
| Auto-imports Nuxt (`isDefined`, `defineStore` sem import) | Imports explicitos                      |
| `null` em toda a codebase                                 | Substituido por `undefined`             |
| Inline types                                              | Extrair para interfaces/types nomeados  |
| String keys sem enum                                      | Usar enum                               |

---

## Plano de migracao (incremental)

### Fase 1 — Monorepo + Domain Package

- Setup Turborepo + workspaces
- Mover codigo framework-agnostic para `packages/domain/`
- Renomear Vanue → Venue, null → undefined
- Testes existentes migram junto
- Nuxt continua funcionando, importa de `@minhatabela/domain`

### Fase 2 — Backend Hono

- Criar `apps/api/`
- Drizzle introspect do Supabase
- Implementar repositories Drizzle
- Implementar rotas (chamam repos + domain services)
- Auth middleware (validar Supabase JWT)
- Deploy como Cloudflare Worker
- Nuxt aponta para nova API

### Fase 3 — Workers

- Scheduled worker para sync de placares
- Queue consumer para LLM
- Mover logica do skill `set-round` para o worker

### Fase 4 — Frontend Vue standalone

- Criar `apps/web/` com Vite + Vue 3
- Instalar @nuxt/ui standalone
- Migrar componentes (remover auto-imports)
- Repository pattern HTTP no frontend
- Stores como estado puro
- Composables como orquestradores
- Vue Router + guards
- Remover todo codigo admin

### Fase 5 — Eliminar Nuxt

- Remover Nuxt do projeto
- Configurar vite-ssg para prerender `/` e `/temporada`
- Atualizar deploy Cloudflare Pages
- Limpar dependencias

### Fase 6 — Refinamento

- Cache com Cloudflare KV para standings
- Testes de integracao para API
- E2E com Playwright
- CI/CD para monorepo
