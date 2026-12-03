# Architecture Decision Records

## ADR-001: Separar frontend e backend em monorepo

**Status:** Aceito
**Data:** 2026-12-02

**Contexto:**
O projeto roda como monolito Nuxt com server routes Nitro que sao thin wrappers sobre Supabase. Toda business logic (standings, qualification zones, season summary) roda no browser. Isso impede reuso da API (mobile, parceiros) e dificulta testes do backend.

**Decisao:**
Separar em monorepo com 3 packages: `packages/domain` (shared), `apps/api` (backend), `apps/web` (frontend). Usar Turborepo para orquestrar builds.

**Consequencias:**

- (+) API reutilizavel para qualquer client
- (+) Backend testavel independente do browser
- (+) Domain compartilhado entre front e back sem duplicacao
- (-) Complexidade operacional de 2 deploys
- (-) Latencia de rede onde antes era computacao local

---

## ADR-002: Hono como framework backend

**Status:** Aceito
**Data:** 2026-12-02

**Contexto:**
Precisamos de um framework backend que rode em Cloudflare Workers (edge), suporte scheduled triggers (cron) e queue consumers, e seja leve o suficiente para cold starts rapidos.

**Alternativas consideradas:**

- NestJS: robusto mas pesado (~2MB bundle), decorators adicionam complexidade desnecessaria para 7 rotas
- Express: nao roda em Workers sem adapter
- Nitro standalone: possivel mas sem ecossistema proprio
- Hono: 14KB, nativo em Workers, middleware system, TypeScript first-class

**Decisao:**
Usar Hono. Um unico Worker exporta `fetch` (API), `scheduled` (cron para sync placares) e `queue` (LLM jobs).

**Consequencias:**

- (+) Bundle minimo, cold starts < 5ms
- (+) Mesmo deploy target (Cloudflare Workers)
- (+) API simples, sem opiniao sobre arquitetura interna
- (+) Suporte nativo a scheduled events e queues
- (-) Sem DI container built-in (DI manual via factory functions)

---

## ADR-003: Drizzle ORM ao inves de Supabase JS client

**Status:** Aceito
**Data:** 2026-12-02

**Contexto:**
O backend precisa de acesso ao Postgres do Supabase. Opcoes: Supabase JS client (REST API over PostgREST), query builder como Kysely, ou ORM como Drizzle/Prisma.

**Alternativas consideradas:**

- Supabase JS client: simples mas sem type safety nas queries, acoplado ao PostgREST
- Prisma: ORM maduro mas pesado para edge, engine nao roda em Workers sem adapter
- Kysely: query builder type-safe mas sem schema management
- Drizzle: ORM leve, edge-compatible, schema-first, migracao built-in, queries type-safe

**Decisao:**
Usar Drizzle ORM conectando via `postgres` driver (TCP) no Supabase Postgres diretamente, bypassing PostgREST. Usar `drizzle-kit pull` para introspectar schema existente.

**Consequencias:**

- (+) Type safety end-to-end: schema → query → result
- (+) Funciona em Cloudflare Workers (edge runtime)
- (+) Schema versionado no repositorio
- (+) Migracao automatica com drizzle-kit
- (-) Conexao TCP precisa de Supabase connection pooler (Supavisor)
- (-) Nao usa RLS do Supabase (auth validada no middleware Hono)

---

## ADR-004: Mover business logic para o backend

**Status:** Aceito
**Data:** 2026-12-02

**Contexto:**
Hoje standings, qualification zones, season summary e filtros sao computados no browser. O frontend recebe 380 partidas brutas e computa tudo localmente. Isso funciona mas:

- Payload grande (~50KB de matches) em toda request
- Logica nao e reutilizavel fora do browser
- Impossivel cachear resultado computado

**Decisao:**
Backend computa standings, zones e season summary. Frontend recebe DTOs prontos. Filtros (homeAway, turnReturn, peakRound) sao query params na API. Frontend e thin client.

**Consequencias:**

- (+) Payload menor (standings = 20 rows vs 380 matches)
- (+) Cache de standings no Cloudflare KV (TTL 5min)
- (+) API reutilizavel
- (+) Frontend simplificado
- (-) Cada mudanca de filtro = nova request (mitigado com debounce + cache)
- (-) View OFICIAL_SIMULADA precisa enviar predictions do usuario para o backend computar

---

## ADR-005: Repository pattern no frontend (stores nao chamam API)

**Status:** Aceito
**Data:** 2026-12-02

**Contexto:**
No Nuxt atual, stores (Pinia) fazem `$fetch()` diretamente para API endpoints. Isso acopla estado reativo a infraestrutura HTTP e dificulta testes.

**Decisao:**
Implementar repository pattern no frontend:

- Ports (interfaces) definidos no domain package
- Implementacoes HTTP em `shared/infra/`
- Composables orquestram: chamam repository → alimentam store
- Stores sao estado reativo puro (getters + setters)
- Repositories injetados via Vue provide/inject

**Consequencias:**

- (+) Stores testaveis sem mock HTTP
- (+) Repository substituivel (HTTP, mock, local storage)
- (+) Separacao clara: composable = orquestracao, store = estado, repo = IO
- (-) Mais indirection que `$fetch` direto

---

## ADR-006: Remover funcionalidades admin

**Status:** Aceito
**Data:** 2026-12-02

**Contexto:**
O projeto tem paginas admin (Generate, Matches) para criar calendario e editar placares. Essas funcionalidades sao usadas raramente e estao sendo substituidas por automacao (Worker de sync de placares) e skills do Claude Code (set-round).

**Codigo removido:**

- `layers/sumula/` inteiro (components, stores, viewmodels, pages)
- `server/api/createMatches.post.ts`
- `server/api/seasonMatches.ts`
- `server/api/sedes.ts`
- `server/api/allTeams.ts`
- `app/middleware/auth.ts` (admin guard)
- Route rules para `/generate` e `/Matches`

**Consequencias:**

- (+) Menos codigo para manter
- (+) Superficie de ataque reduzida (sem endpoints admin)
- (+) Placares atualizados automaticamente (mais confiavel que manual)
- (-) Precisa de Worker funcional antes de remover

---

## ADR-007: Vue 3 standalone com prerender (sem Nuxt)

**Status:** Aceito
**Data:** 2026-12-02

**Contexto:**
Nuxt adiciona SSR, auto-imports, file-based routing e server engine. Com o backend separado (Hono), o server engine do Nuxt nao e mais necessario. As unicas paginas que precisam de SSR para SEO sao `/` (home) e `/temporada`.

**Alternativas consideradas:**

- Manter Nuxt como SPA shell: funciona mas carrega todo o framework
- Vike (vite-plugin-ssr): SSR leve mas adiciona complexidade
- SPA puro + vite-ssg prerender: gera HTML estatico no build para rotas selecionadas

**Decisao:**
Vue 3 + Vite + vue-router como SPA. Usar vite-ssg para prerender `/` e `/temporada` em build time. Paginas dinamicas (`/simular`) funcionam como SPA normal.

**Consequencias:**

- (+) Build mais rapido (sem Nuxt compilation)
- (+) Sem auto-imports magicos (imports explicitos)
- (+) Bundle menor
- (+) Prerender suficiente para SEO das paginas publicas
- (-) Perde file-based routing (vue-router manual)
- (-) Perde integracao automatica de modulos Nuxt

---

## ADR-008: @nuxt/ui standalone para Vue

**Status:** Aceito
**Data:** 2026-12-02

**Contexto:**
O projeto usa @nuxt/ui extensivamente (Button, Card, Table, Toast, Popover, etc). Trocar por outra lib (shadcn-vue, Radix Vue) exigiria reescrever todos os componentes.

**Decisao:**
Usar o pacote `@nuxt/ui-vue` que e a versao standalone do @nuxt/ui para Vue sem Nuxt. Mantemos o mesmo design system, cores, componentes e tokens.

**Consequencias:**

- (+) Zero retrabalho de componentes
- (+) Mesmo look and feel
- (+) Tailwind CSS mantido
- (-) Dependencia de pacote que pode ter menos manutencao que a versao Nuxt

---

## ADR-009: Sem use cases como camada separada

**Status:** Aceito
**Data:** 2026-12-02

**Contexto:**
Clean Architecture classica prescreve uma camada de use cases entre routes e domain. Com apenas 7 rotas e logica concentrada em domain services, use cases seriam pass-throughs que adicionam indirection sem valor.

**Decisao:**
Routes chamam repositories e domain services diretamente. Se uma route ficar complexa demais (> 30 linhas de orquestracao), extrair para um service no domain package.

**Consequencias:**

- (+) Menos boilerplate
- (+) Fluxo mais direto e legivel
- (+) Domain services ja encapsulam a logica pesada
- (-) Routes tem mais responsabilidade (orquestracao + HTTP)
- (-) Se crescer muito, pode ser necessario introduzir use cases depois

---

## ADR-010: Preferir undefined sobre null

**Status:** Aceito
**Data:** 2026-12-02

**Contexto:**
A codebase atual mistura `null` e `undefined` para representar ausencia de valor. Isso cria inconsistencia e obriga checks duplos (`!== null && !== undefined`).

**Decisao:**
Usar `undefined` como unico representante de ausencia. Configurar ESLint para alertar uso de `null`. Excecao: APIs externas que retornam `null` (converter na borda do sistema).

**Consequencias:**

- (+) Consistencia: um unico check (`!== undefined` ou optional chaining)
- (+) Alinha com TypeScript optional properties (`prop?: Type`)
- (+) `JSON.stringify` omite `undefined` (payload menor)
- (-) Supabase/Postgres retorna `null` para colunas nullable (converter no repository)

---

## ADR-011: Enums para string keys, sem inline types

**Status:** Aceito
**Data:** 2026-12-02

**Contexto:**
Consistencia de tipos. Inline types (`{ color: 'success' | 'error' }`) dificultam refactoring e nao aparecem em autocomplete. String literals como keys de objetos nao tem validacao em compile time.

**Decisao:**

- Toda string que representa um conjunto finito de valores = Enum
- Sem inline types: extrair para interface ou type alias nomeado
- Object keys que representam categorias = Enum values

**Consequencias:**

- (+) Autocomplete e refactoring seguros
- (+) Single source of truth para valores validos
- (+) Tipos nomeados melhoram legibilidade
- (-) Mais arquivos de tipo
