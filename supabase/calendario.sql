-- GerviOfertas: calendario de promociones (Panel › Calendario).
-- Si tu base ya existía, corre solo este archivo en Supabase > SQL Editor. Se puede volver a correr.

-- ============ Calendario de promociones ============
-- Fechas que agrega el equipo: días de bancos, eventos de Amazon y notas propias.
-- Las fechas fijas (BANCOLMARTES, CASITA, Prime Day…) vienen en el panel y no se guardan aquí.
create table if not exists public.calendario (
  id uuid primary key default gen_random_uuid(),
  day date not null,
  until date,
  kind text not null default 'yo' check (kind in ('bc', 'dv', 'am', 'otro', 'yo')),
  title text not null check (char_length(title) between 2 and 80),
  code text not null default '' check (char_length(code) <= 40),
  info text not null default '' check (char_length(info) <= 300),
  created_at timestamptz not null default now(),
  check (until is null or until >= day)
);
alter table public.calendario enable row level security;
drop policy if exists "calendario: equipo ve todo" on public.calendario;
create policy "calendario: equipo ve todo" on public.calendario for select using (public.is_staff());
drop policy if exists "calendario: equipo edita" on public.calendario;
create policy "calendario: equipo edita" on public.calendario for all using (public.is_staff()) with check (public.is_staff());
grant select, insert, update, delete on public.calendario to authenticated;
do $$
begin
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and tablename = 'calendario') then
    alter publication supabase_realtime add table public.calendario;
  end if;
end $$;
