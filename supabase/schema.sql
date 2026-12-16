-- Schema do GitHub Wrapped para Supabase (PostgreSQL)
-- Execute este script no SQL Editor do seu projeto Supabase.

create table if not exists wrapped (
  id uuid primary key default gen_random_uuid(),
  username text not null,
  year int not null,
  data jsonb not null,
  views int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (username, year)
);

create table if not exists reactions (
  id bigint generated always as identity primary key,
  wrapped_id uuid not null references wrapped(id) on delete cascade,
  kind text not null check (kind in ('fogo', 'palmas', 'uau')),
  created_at timestamptz not null default now()
);

create index if not exists idx_wrapped_views on wrapped (views desc);
create index if not exists idx_reactions_wrapped_id on reactions (wrapped_id);

-- Leitura pública; escrita somente pelo servidor (chave secreta / service_role)
alter table wrapped enable row level security;
alter table reactions enable row level security;

drop policy if exists "leitura publica" on wrapped;
create policy "leitura publica" on wrapped for select using (true);

drop policy if exists "leitura publica" on reactions;
create policy "leitura publica" on reactions for select using (true);

-- Contador de visualizações sem condição de corrida
create or replace function increment_views(w uuid) returns void
language sql
security definer
as $$
  update wrapped set views = views + 1 where id = w;
$$;

-- Permissões explícitas de acesso para roles do Supabase
grant usage on schema public to anon, authenticated, service_role;
grant select on table wrapped, reactions to anon, authenticated;
grant all on table wrapped, reactions to service_role;
grant execute on function increment_views(uuid) to service_role;
