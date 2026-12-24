-- GerviOfertas: visitas a la página y de dónde llegan (Instagram, WhatsApp, Google…), para el Resumen del panel.
-- No guarda datos personales: un número al azar por visita, la hora, el origen y si terminó yendo a la tienda.
-- Se puede correr varias veces sin problema.

create table if not exists public.site_visits (
  id uuid primary key,
  at timestamptz not null default now(),
  src text not null check (src in ('ig', 'wa', 'fb', 'x', 'go', 'link', 'dir', 'otro')),
  went boolean not null default false
);
create index if not exists site_visits_at_idx on public.site_visits (at desc);
alter table public.site_visits enable row level security;
-- Sin políticas: nadie lee ni escribe directo, solo con las funciones de abajo.
revoke all on public.site_visits from anon, authenticated;

-- Suma una visita (con freno anti-abuso: máximo 600 por minuto en toda la página).
create or replace function public.add_visit(vid uuid, origin text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if vid is null then return; end if;
  if (select count(*) from public.site_visits where at > now() - interval '1 minute') >= 600 then return; end if;
  insert into public.site_visits (id, src)
  values (vid, case when origin in ('ig', 'wa', 'fb', 'x', 'go', 'link', 'dir') then origin else 'otro' end)
  on conflict (id) do nothing;
end $$;

-- Marca que esa visita fue a la tienda.
create or replace function public.visit_went(vid uuid) returns void
language sql security definer set search_path = public as $$
  update public.site_visits set went = true where id = vid and not went and at > now() - interval '1 day'
$$;

-- Visitas por día (hora de Colombia) y origen. Solo para el equipo.
create or replace function public.admin_visits(days int default 180)
returns table (day date, src text, visits bigint, went bigint)
language plpgsql stable security definer set search_path = public as $$
begin
  if public.is_staff() is not true then raise exception 'Solo para el equipo'; end if;
  return query
  select (v.at at time zone 'America/Bogota')::date, v.src, count(*), count(*) filter (where v.went)
  from public.site_visits v
  where v.at >= ((now() at time zone 'America/Bogota')::date - (least(greatest(days, 1), 400) - 1))::timestamp at time zone 'America/Bogota'
  group by 1, 2 order by 1, 2;
end $$;

revoke all on function public.add_visit(uuid, text), public.visit_went(uuid), public.admin_visits(int) from public, anon;
grant execute on function public.add_visit(uuid, text), public.visit_went(uuid) to anon, authenticated;
grant execute on function public.admin_visits(int) to authenticated;
