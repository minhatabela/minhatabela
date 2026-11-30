-- season_qualification passa a guardar a REGRA BASE da temporada (sem repasses).
-- Os repasses (Copa do Brasil, títulos continentais, finalista rebaixado) são
-- calculados no app a partir da classificação e dos clubes em season_qualifier.
alter table public.season_qualification
  add column if not exists cup_group_slots integer not null default 1 check (cup_group_slots >= 0),
  add column if not exists cup_preliminary_slots integer not null default 1 check (cup_preliminary_slots >= 0);

alter table public.season_qualification drop constraint if exists season_qualification_total_check;
alter table public.season_qualification add constraint season_qualification_total_check check (
  libertadores_group_slots + libertadores_preliminary_slots + cup_group_slots
    + cup_preliminary_slots + sudamericana_slots + relegation_slots <= 20
);

-- 2026: base CBF (G-4 grupos + 5º preliminar, Copa do Brasil campeão grupos + vice preliminar)
update public.season_qualification
set libertadores_group_slots = 4,
    libertadores_preliminary_slots = 1,
    cup_group_slots = 1,
    cup_preliminary_slots = 1,
    sudamericana_slots = 6,
    relegation_slots = 4,
    notes = 'Regra base CBF 2026. Repasses calculados a partir de season_qualifier.',
    updated_at = now()
where season = 2026;

-- Clubes classificados à Libertadores por fora do Brasileirão.
-- cup_finalist é usado antes da final; depois, troque por cup_champion / cup_runner_up.
create table if not exists public.season_qualifier (
  season integer not null references public.season_qualification (season) on delete cascade,
  team uuid not null references public.clube (id),
  kind text not null check (
    kind in ('libertadores_champion', 'sudamericana_champion', 'cup_champion', 'cup_runner_up', 'cup_finalist')
  ),
  created_at timestamptz not null default now(),
  primary key (season, team, kind)
);

create index if not exists season_qualifier_team_idx on public.season_qualifier (team);

alter table public.season_qualifier enable row level security;

-- 2026: Palmeiras campeão da Libertadores; Palmeiras e Grêmio finalistas da Copa do Brasil (final em 06/12)
insert into public.season_qualifier (season, team, kind)
select 2026, c.id, q.kind
from (values
  ('Palmeiras', 'libertadores_champion'),
  ('Palmeiras', 'cup_finalist'),
  ('Grêmio', 'cup_finalist')
) as q (team_name, kind)
join public.clube c on c.nome_popular = q.team_name and c.archived = false
on conflict do nothing;
