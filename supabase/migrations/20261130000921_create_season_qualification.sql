-- Faixas de classificação por temporada (Libertadores, Sul-Americana, rebaixamento).
-- Os valores são os EFETIVOS: quando vagas forem repassadas para a tabela
-- (Copa do Brasil, campeão da Libertadores/Sul-Americana), atualize a linha da temporada.
create table if not exists public.season_qualification (
  season integer primary key,
  libertadores_group_slots integer not null check (libertadores_group_slots >= 0),
  libertadores_preliminary_slots integer not null check (libertadores_preliminary_slots >= 0),
  sudamericana_slots integer not null check (sudamericana_slots >= 0),
  relegation_slots integer not null check (relegation_slots >= 0),
  notes text,
  updated_at timestamptz not null default now(),
  constraint season_qualification_total_check check (
    libertadores_group_slots + libertadores_preliminary_slots + sudamericana_slots + relegation_slots <= 20
  )
);

-- Leitura feita apenas pelo servidor (service role), então RLS fica ligado sem policies públicas.
alter table public.season_qualification enable row level security;

-- 2026 (vagas para 2027). Base CBF: G-4 fase de grupos + 5º na preliminar, Sula 6º-11º, Z-4.
-- Repasses já definidos em 29/11/2026:
--   +1 grupos: Palmeiras campeão da Libertadores 2026 e já classificado pela tabela.
--   +1 preliminar: Palmeiras finalista da Copa do Brasil (x Grêmio) já classificado pela tabela.
-- Pendente: se o Grêmio for rebaixado e ficar impedido de jogar a Libertadores, mais uma vaga desce.
insert into public.season_qualification
  (season, libertadores_group_slots, libertadores_preliminary_slots, sudamericana_slots, relegation_slots, notes)
values
  (2026, 5, 2, 6, 4, 'Base G-5 + Palmeiras campeão da Libertadores + Palmeiras finalista da Copa do Brasil')
on conflict (season) do update set
  libertadores_group_slots = excluded.libertadores_group_slots,
  libertadores_preliminary_slots = excluded.libertadores_preliminary_slots,
  sudamericana_slots = excluded.sudamericana_slots,
  relegation_slots = excluded.relegation_slots,
  notes = excluded.notes,
  updated_at = now();
