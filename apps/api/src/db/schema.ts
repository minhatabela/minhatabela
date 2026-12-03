import { pgTable, uuid, text, integer, bigint, boolean, timestamp } from 'drizzle-orm/pg-core'

export const clube = pgTable('clube', {
  id: uuid('id').primaryKey().defaultRandom(),
  nomePopular: text('nome_popular'),
  escudo: text('escudo'),
  archived: boolean('archived').notNull().default(false),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow()
})

export const sede = pgTable('sede', {
  id: uuid('id').primaryKey().defaultRandom(),
  nomePopular: text('nome_popular').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow()
})

export const partida = pgTable('partida', {
  id: uuid('id').primaryKey().defaultRandom(),
  season: integer('season').notNull().default(2026),
  rodada: integer('rodada'),
  data: timestamp('data', { withTimezone: true }),
  mandante: uuid('mandante').references(() => clube.id),
  visitante: uuid('visitante').references(() => clube.id),
  sedeId: uuid('sede').references(() => sede.id),
  golsMandante: bigint('gols_mandante', { mode: 'number' }),
  golsVisitante: bigint('gols_visitante', { mode: 'number' }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true })
})

export const simulacao = pgTable('simulacao', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').notNull(),
  partidaId: uuid('partida')
    .notNull()
    .references(() => partida.id),
  golsMandante: integer('gols_mandante'),
  golsVisitante: integer('gols_visitante'),
  season: integer('season').notNull().default(2026),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow()
})

export const seasonQualification = pgTable('season_qualification', {
  season: integer('season').primaryKey(),
  libertadoresGroupSlots: integer('libertadores_group_slots').notNull(),
  libertadoresPreliminarySlots: integer('libertadores_preliminary_slots').notNull(),
  cupGroupSlots: integer('cup_group_slots').notNull().default(1),
  cupPreliminarySlots: integer('cup_preliminary_slots').notNull().default(1),
  sudamericanaSlots: integer('sudamericana_slots').notNull(),
  relegationSlots: integer('relegation_slots').notNull(),
  notes: text('notes'),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow()
})

export const seasonQualifier = pgTable('season_qualifier', {
  season: integer('season')
    .notNull()
    .references(() => seasonQualification.season),
  team: uuid('team')
    .notNull()
    .references(() => clube.id),
  kind: text('kind').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow()
})

export const seasonPromotion = pgTable('season_promotion', {
  season: integer('season').notNull(),
  team: uuid('team')
    .notNull()
    .references(() => clube.id),
  divisionPosition: integer('division_position').notNull(),
  route: text('route').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow()
})
