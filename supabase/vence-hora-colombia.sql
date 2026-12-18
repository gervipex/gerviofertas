-- GerviOfertas: las promociones que vencen hoy se ven hasta la medianoche de Colombia.
-- Antes la base comparaba con la fecha UTC, así que desde las 7 PM de Colombia
-- (medianoche UTC) escondía las que vencían ese mismo día.
-- Si tu base ya existía, corre solo este archivo en Supabase > SQL Editor. Se puede volver a correr.

drop policy if exists "deals: público ve lo publicado" on public.deals;
create policy "deals: público ve lo publicado" on public.deals for select
  using (status = 'pub' and (expires_on is null or expires_on >= (now() at time zone 'America/Bogota')::date));

create or replace function public.deal_visible(did uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.deals d where d.id = did and d.status = 'pub' and (d.expires_on is null or d.expires_on >= (now() at time zone 'America/Bogota')::date))
$$;

create or replace function public.deal_stats()
returns table (deal_id uuid, likes bigint, ok bigint, ko bigint, clicks bigint, comments bigint)
language sql stable security definer set search_path = public as $$
  select d.id,
    (select count(*) from public.deal_reactions r where r.deal_id = d.id and r.kind = 'like'),
    (select count(*) from public.deal_reactions r where r.deal_id = d.id and r.kind = 'ok'),
    (select count(*) from public.deal_reactions r where r.deal_id = d.id and r.kind = 'ko'),
    coalesce((select c.clicks from public.deal_clicks c where c.deal_id = d.id), 0),
    (select count(*) from public.comments m where m.deal_id = d.id and not m.hidden)
  from public.deals d
  where d.status = 'pub' and (d.expires_on is null or d.expires_on >= (now() at time zone 'America/Bogota')::date)
$$;
