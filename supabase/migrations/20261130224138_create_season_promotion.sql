create table if not exists public.season_promotion (
  season integer not null,
  team uuid not null references public.clube (id),
  division_position integer not null check (division_position > 0),
  route text not null check (route in ('direct', 'playoff')),
  created_at timestamptz not null default now(),
  primary key (season, team)
);

create index if not exists season_promotion_team_idx on public.season_promotion (team);

alter table public.season_promotion enable row level security;

insert into public.clube (nome_popular, escudo, archived)
select q.name, q.emblem, true
from (values
  ('Novorizontino', 'https://a.espncdn.com/i/teamlogos/soccer/500/18127.png'),
  ('Vila Nova', 'https://a.espncdn.com/i/teamlogos/soccer/500/9973.png')
) as q (name, emblem)
where not exists (select 1 from public.clube c where c.nome_popular = q.name);

insert into public.season_promotion (season, team, division_position, route)
select 2026, c.id, q.division_position, q.route
from (values
  ('Novorizontino', 1, 'direct'),
  ('Juventude', 2, 'direct'),
  ('Vila Nova', 3, 'playoff'),
  ('Fortaleza', 4, 'playoff')
) as q (team_name, division_position, route)
join public.clube c on c.nome_popular = q.team_name
on conflict do nothing;
