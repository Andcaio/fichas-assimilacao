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

-- ===== Campanhas =====
-- O mestre cria a campanha e passa o código. O jogador entra com o código e escolhe uma ficha sua.
-- O mestre lê (sem editar) as fichas escolhidas na mesa; os jogadores veem quem está na mesa, mas não as fichas dos outros.
create table if not exists public.campanhas (
  id uuid primary key default gen_random_uuid(),
  nome text not null check (length(trim(nome)) between 1 and 80),
  codigo text not null unique default upper(substr(md5(random()::text || clock_timestamp()::text), 1, 6)),
  mestre uuid not null default auth.uid() references auth.users (id) on delete cascade,
  mestre_nome text not null default '',
  criada timestamptz not null default now()
);
create table if not exists public.campanha_jogadores (
  campanha uuid not null references public.campanhas (id) on delete cascade,
  jogador uuid not null default auth.uid() references auth.users (id) on delete cascade,
  nome text not null default '',
  ficha text references public.fichas (id) on delete set null,
  primary key (campanha, jogador)
);

-- capa (imagem reduzida, em data URL) e descrição da campanha, editadas pelo mestre
alter table public.campanhas add column if not exists descricao text not null default '' check (length(descricao) <= 2000);
alter table public.campanhas add column if not exists capa text not null default '' check (length(capa) <= 400000);

-- Funções de apoio das regras (security definer: consultam sem cair nas próprias regras, evitando laço)
create or replace function public.eh_mestre(c uuid) returns boolean language sql stable security definer set search_path = '' as
  $$ select exists (select 1 from public.campanhas where id = c and mestre = auth.uid()) $$;
create or replace function public.eh_jogador(c uuid) returns boolean language sql stable security definer set search_path = '' as
  $$ select exists (select 1 from public.campanha_jogadores where campanha = c and jogador = auth.uid()) $$;
create or replace function public.minha_ficha(f text) returns boolean language sql stable security definer set search_path = '' as
  $$ select exists (select 1 from public.fichas where id = f and dono = auth.uid()) $$;
create or replace function public.ficha_na_minha_mesa(f text) returns boolean language sql stable security definer set search_path = '' as
  $$ select exists (select 1 from public.campanha_jogadores j join public.campanhas c on c.id = j.campanha
                    where j.ficha = f and c.mestre = auth.uid()) $$;

-- Entrar pelo código (o jogador não enxerga a campanha antes de entrar, por isso é uma função)
create or replace function public.entrar_campanha(cod text, nome_jogador text, ficha_id text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare c uuid;
begin
  if auth.uid() is null then raise exception 'Entre na sua conta primeiro'; end if;
  select id into c from public.campanhas where codigo = upper(trim(cod));
  if c is null then raise exception 'Código de campanha não encontrado'; end if;
  if ficha_id is not null and not public.minha_ficha(ficha_id) then raise exception 'Ficha não encontrada na sua conta'; end if;
  insert into public.campanha_jogadores (campanha, jogador, nome, ficha)
    values (c, auth.uid(), coalesce(nome_jogador, ''), ficha_id)
    on conflict (campanha, jogador) do update set nome = excluded.nome, ficha = excluded.ficha;
  return c;
end $$;

-- Personagens da mesa para quem participa dela: só nome, ocupação e retrato de cada ficha, mais o nick do dono
-- (a ficha inteira continua visível só para o dono e o mestre)
create or replace function public.personagens_da_mesa(c uuid)
returns table (jogador uuid, nick text, ficha text, nome text, ocupacao text, foto text)
language sql stable security definer set search_path = '' as $$
  select j.jogador, j.nome, j.ficha, f.dados ->> 'nome', f.dados ->> 'ocupacao', f.dados ->> 'foto'
  from public.campanha_jogadores j
  left join public.fichas f on f.id = j.ficha and f.dono = j.jogador
  where j.campanha = c and (public.eh_mestre(c) or public.eh_jogador(c))
  order by j.nome
$$;

-- Excluir a própria conta: apaga também as fichas, campanhas e participações (on delete cascade)
create or replace function public.excluir_conta() returns void language sql security definer set search_path = '' as
  $$ delete from auth.users where id = auth.uid() $$;

revoke all on function public.eh_mestre(uuid), public.eh_jogador(uuid), public.minha_ficha(text),
  public.ficha_na_minha_mesa(text), public.entrar_campanha(text, text, text), public.excluir_conta(),
  public.personagens_da_mesa(uuid) from public, anon;
grant execute on function public.eh_mestre(uuid), public.eh_jogador(uuid), public.minha_ficha(text),
  public.ficha_na_minha_mesa(text), public.entrar_campanha(text, text, text), public.excluir_conta(),
  public.personagens_da_mesa(uuid) to authenticated;

revoke all on public.campanhas, public.campanha_jogadores from anon;
revoke all on public.campanhas, public.campanha_jogadores from authenticated;
grant select, insert, delete on public.campanhas to authenticated;
grant update (nome, mestre_nome, descricao, capa) on public.campanhas to authenticated;
grant select, delete on public.campanha_jogadores to authenticated;
grant update (nome, ficha) on public.campanha_jogadores to authenticated; -- entrar só pela função
alter table public.campanhas enable row level security;
alter table public.campanha_jogadores enable row level security;

drop policy if exists "mesa le" on public.campanhas;
drop policy if exists "mestre cria" on public.campanhas;
drop policy if exists "mestre edita" on public.campanhas;
drop policy if exists "mestre exclui" on public.campanhas;
create policy "mesa le" on public.campanhas for select to authenticated using (mestre = auth.uid() or public.eh_jogador(id));
create policy "mestre cria" on public.campanhas for insert to authenticated with check (mestre = auth.uid());
create policy "mestre edita" on public.campanhas for update to authenticated using (mestre = auth.uid()) with check (mestre = auth.uid());
create policy "mestre exclui" on public.campanhas for delete to authenticated using (mestre = auth.uid());

drop policy if exists "mesa le" on public.campanha_jogadores;
drop policy if exists "jogador edita" on public.campanha_jogadores;
drop policy if exists "jogador sai ou mestre tira" on public.campanha_jogadores;
create policy "mesa le" on public.campanha_jogadores for select to authenticated
  using (jogador = auth.uid() or public.eh_mestre(campanha) or public.eh_jogador(campanha));
create policy "jogador edita" on public.campanha_jogadores for update to authenticated
  using (jogador = auth.uid()) with check (jogador = auth.uid() and (ficha is null or public.minha_ficha(ficha)));
create policy "jogador sai ou mestre tira" on public.campanha_jogadores for delete to authenticated
  using (jogador = auth.uid() or public.eh_mestre(campanha));

-- O mestre lê as fichas que os jogadores escolheram nas campanhas dele (editar continua só com o dono)
drop policy if exists "mestre le" on public.fichas;
create policy "mestre le" on public.fichas for select to authenticated using (public.ficha_na_minha_mesa(id));

-- ===== Material do Assimilador: Conflitos e NPCs =====
-- Só o Assimilador (mestre) da campanha lê, cria, edita e apaga. Os jogadores não enxergam nem o que existe.
create table if not exists public.conflitos (
  id uuid primary key default gen_random_uuid(),
  campanha uuid not null references public.campanhas (id) on delete cascade,
  dados jsonb not null default '{}' check (pg_column_size(dados) <= 200000),
  atualizado timestamptz not null default now()
);
create table if not exists public.npcs (
  id uuid primary key default gen_random_uuid(),
  campanha uuid not null references public.campanhas (id) on delete cascade,
  dados jsonb not null default '{}' check (pg_column_size(dados) <= 500000), -- ficha completa, com retrato
  atualizado timestamptz not null default now()
);
revoke all on public.conflitos, public.npcs from anon;
grant select, insert, update, delete on public.conflitos, public.npcs to authenticated;
alter table public.conflitos enable row level security;
alter table public.npcs enable row level security;
drop policy if exists "so o assimilador" on public.conflitos;
drop policy if exists "so o assimilador" on public.npcs;
create policy "so o assimilador" on public.conflitos for all to authenticated
  using (public.eh_mestre(campanha)) with check (public.eh_mestre(campanha));
create policy "so o assimilador" on public.npcs for all to authenticated
  using (public.eh_mestre(campanha)) with check (public.eh_mestre(campanha));

-- Trocar um Infectado perdido (pág. 124): antes de sair da mesa, a ficha dele é copiada para os NPCs do Assimilador.
-- O jogador não escreve em npcs; esta função copia só a ficha dele que está na mesa, e uma vez só
-- (origem = id da ficha, igual ao botão "Virar NPC").
create or replace function public.guardar_perdido(c uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare
  f public.fichas;
  novo uuid := gen_random_uuid();
begin
  -- trava a vaga: dois pedidos ao mesmo tempo não criam duas cópias
  perform 1 from public.campanha_jogadores where campanha = c and jogador = auth.uid() for update;
  select x.* into f from public.campanha_jogadores j
    join public.fichas x on x.id = j.ficha and x.dono = j.jogador
    where j.campanha = c and j.jogador = auth.uid();
  if f.id is null then raise exception 'Você não tem ficha nesta campanha'; end if;
  if exists (select 1 from public.npcs where campanha = c and dados ->> 'origem' = f.id) then return; end if;
  insert into public.npcs (id, campanha, dados)
    values (novo, c, f.dados || jsonb_build_object('id', novo, 'origem', f.id));
end $$;
revoke all on function public.guardar_perdido(uuid) from public, anon;
grant execute on function public.guardar_perdido(uuid) to authenticated;

-- ===== Chat de rolagens da campanha =====
-- Assimilador e jogadores da mesa leem e mandam rolagens; ninguém edita; só o Assimilador apaga (limpar o chat).
create table if not exists public.rolagens (
  id bigint generated always as identity primary key,
  campanha uuid not null references public.campanhas (id) on delete cascade,
  autor uuid not null default auth.uid() references auth.users on delete cascade,
  personagem text not null default '' check (length(personagem) <= 80),
  nick text not null default '' check (length(nick) <= 40),
  dados jsonb not null check (pg_column_size(dados) <= 8000), -- tipo, o que foi usado, dados rolados, mantidos
  criada timestamptz not null default now()
);
create index if not exists rolagens_campanha on public.rolagens (campanha, criada desc);
revoke all on public.rolagens from anon;
grant select, insert on public.rolagens to authenticated;
alter table public.rolagens enable row level security;
drop policy if exists "mesa le" on public.rolagens;
drop policy if exists "mesa rola" on public.rolagens;
create policy "mesa le" on public.rolagens for select to authenticated
  using (public.eh_mestre(campanha) or public.eh_jogador(campanha));
create policy "mesa rola" on public.rolagens for insert to authenticated
  with check (autor = auth.uid() and (public.eh_mestre(campanha) or public.eh_jogador(campanha)));
grant delete on public.rolagens to authenticated;
drop policy if exists "mestre limpa" on public.rolagens;
create policy "mestre limpa" on public.rolagens for delete to authenticated
  using (public.eh_mestre(campanha));
-- tempo real: a mesa recebe cada rolagem nova na hora (o Supabase aplica as regras acima a quem escuta)
do $$ begin
  alter publication supabase_realtime add table public.rolagens;
exception when duplicate_object then null;
end $$;

-- ===== Anotações da campanha =====
-- Cada pessoa da mesa (Assimilador ou jogador) tem um bloco de notas por campanha que só ela lê.
create table if not exists public.anotacoes (
  campanha uuid not null references public.campanhas (id) on delete cascade,
  autor uuid not null default auth.uid() references auth.users on delete cascade,
  texto text not null default '' check (length(texto) <= 50000),
  atualizado timestamptz not null default now(),
  primary key (campanha, autor)
);
revoke all on public.anotacoes from anon;
grant select, insert, update, delete on public.anotacoes to authenticated;
alter table public.anotacoes enable row level security;
drop policy if exists "so quem escreveu" on public.anotacoes;
create policy "so quem escreveu" on public.anotacoes for all to authenticated
  using (autor = auth.uid())
  with check (autor = auth.uid() and (public.eh_mestre(campanha) or public.eh_jogador(campanha)));

-- ===== Entregas de itens =====
-- O Assimilador manda um item para um jogador da mesa; só os dois veem. O jogador pega (apaga a linha e põe o item
-- na própria ficha): o Assimilador continua sem escrever nas fichas dos outros.
create table if not exists public.entregas (
  id uuid primary key default gen_random_uuid(),
  campanha uuid not null,
  jogador uuid not null,
  item jsonb not null check (jsonb_typeof(item) = 'object' and pg_column_size(item) <= 8000),
  criada timestamptz not null default now(),
  foreign key (campanha, jogador) references public.campanha_jogadores (campanha, jogador) on delete cascade
);
create index if not exists entregas_vaga on public.entregas (campanha, jogador);
revoke all on public.entregas from anon, authenticated;
grant select, insert, delete on public.entregas to authenticated;
alter table public.entregas enable row level security;
drop policy if exists "mestre ou destinatario le" on public.entregas;
drop policy if exists "mestre entrega" on public.entregas;
drop policy if exists "jogador pega ou mestre cancela" on public.entregas;
create policy "mestre ou destinatario le" on public.entregas for select to authenticated
  using (jogador = auth.uid() or public.eh_mestre(campanha));
create policy "mestre entrega" on public.entregas for insert to authenticated
  with check (public.eh_mestre(campanha));
create policy "jogador pega ou mestre cancela" on public.entregas for delete to authenticated
  using (jogador = auth.uid() or public.eh_mestre(campanha));

-- ===== Refúgios =====
-- O Assimilador cria e edita. Os jogadores leem só os que ele mostra, pela função abaixo, que tira o Perigo e as notas dele.
create table if not exists public.refugios (
  id uuid primary key default gen_random_uuid(),
  campanha uuid not null references public.campanhas (id) on delete cascade,
  dados jsonb not null default '{}' check (jsonb_typeof(dados) = 'object' and pg_column_size(dados) <= 200000),
  atualizado timestamptz not null default now()
);
create index if not exists refugios_campanha on public.refugios (campanha);
revoke all on public.refugios from anon, authenticated;
grant select, insert, update, delete on public.refugios to authenticated;
alter table public.refugios enable row level security;
drop policy if exists "so o assimilador" on public.refugios;
create policy "so o assimilador" on public.refugios for all to authenticated
  using (public.eh_mestre(campanha)) with check (public.eh_mestre(campanha));
create or replace function public.refugios_da_mesa(c uuid) returns setof jsonb
language sql stable security definer set search_path = '' as $$
  select (dados - 'perigo' - 'notas') || jsonb_build_object('id', id,
    'protegido', coalesce((dados ->> 'defesa')::numeric, 0) >= coalesce((dados ->> 'perigo')::numeric, 0))
  from public.refugios
  where campanha = c and dados ->> 'visivel' = 'true' and (public.eh_mestre(c) or public.eh_jogador(c))
  order by dados ->> 'nome'
$$;
revoke all on function public.refugios_da_mesa(uuid) from public, anon;
grant execute on function public.refugios_da_mesa(uuid) to authenticated;

-- ===== Dados 3D ao vivo =====
-- O site manda cada rolagem num canal privado do Realtime chamado "dados:<id da campanha>".
-- Só o Assimilador e os jogadores daquela campanha ouvem e enviam nesse canal.
create or replace function public.eh_da_mesa_do_canal(topico text)
returns boolean language sql stable security definer set search_path = '' as $$
  select case when topico ~ '^dados:[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
    then public.eh_mestre(substr(topico, 7)::uuid) or public.eh_jogador(substr(topico, 7)::uuid)
    else false end
$$;
revoke all on function public.eh_da_mesa_do_canal(text) from public, anon;
grant execute on function public.eh_da_mesa_do_canal(text) to authenticated;
drop policy if exists "mesa ouve os dados" on realtime.messages;
create policy "mesa ouve os dados" on realtime.messages for select to authenticated
  using (realtime.messages.extension = 'broadcast' and public.eh_da_mesa_do_canal(realtime.topic()));
drop policy if exists "mesa joga os dados" on realtime.messages;
create policy "mesa joga os dados" on realtime.messages for insert to authenticated
  with check (realtime.messages.extension = 'broadcast' and public.eh_da_mesa_do_canal(realtime.topic()));
