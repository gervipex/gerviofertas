-- GerviOfertas: estadísticas por día para el Resumen del panel (clics, vistas, me gusta y comentarios).
-- Cada clic en "Ir a la promoción" y cada vez que alguien abre el detalle queda con su fecha.

create table if not exists public.deal_events (
  id bigint generated always as identity primary key,
  deal_id uuid not null references public.deals (id) on delete cascade,
  kind text not null check (kind in ('click', 'view')),
  at timestamptz not null default now()
);
create index if not exists deal_events_at_idx on public.deal_events (at desc);
create index if not exists deal_events_deal_idx on public.deal_events (deal_id, kind);
alter table public.deal_events enable row level security;
-- Sin políticas: nadie lee ni escribe directo, solo con las funciones de abajo.

-- Cuenta un clic en "Ir a la promoción" (total y por día).
create or replace function public.add_click(did uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.deal_visible(did) then return; end if;
  insert into public.deal_clicks (deal_id, clicks) values (did, 1)
  on conflict (deal_id) do update set clicks = public.deal_clicks.clicks + 1;
  insert into public.deal_events (deal_id, kind) values (did, 'click');
end $$;

-- Cuenta una vista cuando alguien abre el detalle de una promoción.
create or replace function public.add_view(did uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.deal_visible(did) then return; end if;
  if (select count(*) from public.deal_events where kind = 'view' and at > now() - interval '1 minute') >= 600 then return; end if;
  insert into public.deal_events (deal_id, kind) values (did, 'view');
end $$;

-- Totales por día (hora de Colombia) de los últimos N días. Solo para el equipo.
create or replace function public.admin_daily(days int default 90)
returns table (day date, clicks bigint, views bigint, likes bigint, comments bigint)
language plpgsql stable security definer set search_path = public as $$
declare t0 date := (now() at time zone 'America/Bogota')::date - (least(greatest(days, 1), 400) - 1);
begin
  if not public.is_staff() then raise exception 'Solo para el equipo'; end if;
  return query
  with d as (select g::date as day from generate_series(t0, (now() at time zone 'America/Bogota')::date, interval '1 day') g),
  e as (select (x.at at time zone 'America/Bogota')::date as day, x.kind from public.deal_events x where x.at >= t0::timestamp at time zone 'America/Bogota'),
  r as (select (x.created_at at time zone 'America/Bogota')::date as day from public.deal_reactions x where x.kind = 'like' and x.created_at >= t0::timestamp at time zone 'America/Bogota'),
  c as (select (x.created_at at time zone 'America/Bogota')::date as day from public.comments x where not x.hidden and x.created_at >= t0::timestamp at time zone 'America/Bogota')
  select d.day,
    (select count(*) from e where e.day = d.day and e.kind = 'click'),
    (select count(*) from e where e.day = d.day and e.kind = 'view'),
    (select count(*) from r where r.day = d.day),
    (select count(*) from c where c.day = d.day)
  from d order by d.day;
end $$;

-- Clics y vistas de cada promoción en los últimos N días. Solo para el equipo.
create or replace function public.admin_deal_range(days int default 30)
returns table (deal_id uuid, clicks bigint, views bigint)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_staff() then raise exception 'Solo para el equipo'; end if;
  return query
  select x.deal_id, count(*) filter (where x.kind = 'click'), count(*) filter (where x.kind = 'view')
  from public.deal_events x
  where x.at >= ((now() at time zone 'America/Bogota')::date - (least(greatest(days, 1), 400) - 1))::timestamp at time zone 'America/Bogota'
  group by x.deal_id;
end $$;

revoke all on function public.admin_daily(int), public.admin_deal_range(int) from public, anon;
grant execute on function public.add_click(uuid), public.add_view(uuid) to anon, authenticated;
grant execute on function public.admin_daily(int), public.admin_deal_range(int) to authenticated;
