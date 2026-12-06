-- Rode no Supabase: SQL Editor > New query > cole tudo > Run. Pode rodar de novo sem problema.
-- Cada ficha é uma linha: o id, a ficha inteira em JSON e o dono (a conta que criou).
create table if not exists public.fichas (
  id text primary key,
  dados jsonb not null
);
alter table public.fichas add column if not exists dono uuid references auth.users (id) on delete cascade default auth.uid();

-- Fichas individuais: só quem está logado acessa, e cada conta só vê e mexe nas próprias.
-- (as regras antigas de "todos editam tudo" saem)
revoke all on public.fichas from anon;
grant select, insert, update, delete on public.fichas to authenticated;
alter table public.fichas enable row level security;
drop policy if exists "todos leem" on public.fichas;
drop policy if exists "todos criam" on public.fichas;
drop policy if exists "todos editam" on public.fichas;
drop policy if exists "todos excluem" on public.fichas;
drop policy if exists "dono le" on public.fichas;
drop policy if exists "dono cria" on public.fichas;
drop policy if exists "dono edita" on public.fichas;
drop policy if exists "dono exclui" on public.fichas;
create policy "dono le" on public.fichas for select to authenticated using (dono = auth.uid());
create policy "dono cria" on public.fichas for insert to authenticated with check (dono = auth.uid());
create policy "dono edita" on public.fichas for update to authenticated using (dono = auth.uid()) with check (dono = auth.uid());
create policy "dono exclui" on public.fichas for delete to authenticated using (dono = auth.uid());
