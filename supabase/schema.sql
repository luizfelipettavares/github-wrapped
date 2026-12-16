-- GitHub Wrapped — schema do banco (Supabase / Postgres)
-- Rodar no SQL Editor do Supabase. Baseado no script de partida da atividade.

create table wrapped (
  id uuid primary key default gen_random_uuid(),
  username text not null,
  year int not null,
  data jsonb not null,
  views int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (username, year)
);

create table reactions (
  id bigint generated always as identity primary key,
  wrapped_id uuid not null references wrapped(id) on delete cascade,
  kind text not null check (kind in ('fogo', 'palmas', 'uau')),
  created_at timestamptz not null default now()
);

create index reactions_wrapped_id_idx on reactions (wrapped_id);

-- leitura pública; escrita só pelo servidor (chave secreta)
alter table wrapped enable row level security;
alter table reactions enable row level security;
create policy "leitura publica" on wrapped for select using (true);
create policy "leitura publica" on reactions for select using (true);

-- contador de visualizações sem condição de corrida
create function increment_views(w uuid) returns void
language sql as $$
  update wrapped set views = views + 1 where id = w;
$$;

-- extensão: total de reações por Wrapped, usada no ranking "mais reagidos"
create view wrapped_reacoes
with (security_invoker = true) as
select
  w.id,
  w.username,
  w.year,
  w.data,
  w.views,
  count(r.id)::int as total_reacoes
from wrapped w
left join reactions r on r.wrapped_id = w.id
group by w.id;
