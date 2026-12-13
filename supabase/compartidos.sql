-- GerviOfertas: cuenta cuántas veces comparten cada promoción desde la tienda (WhatsApp, Facebook, X o el menú del celular).
-- Se puede correr varias veces sin problema.

alter table public.deal_events drop constraint if exists deal_events_kind_check;
alter table public.deal_events add constraint deal_events_kind_check check (kind in ('click', 'view', 'share'));

-- Suma un compartido (con freno anti-abuso: máximo 300 por minuto en toda la tienda).
create or replace function public.add_share(did uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.deal_visible(did) then return; end if;
  if (select count(*) from public.deal_events where kind = 'share' and at > now() - interval '1 minute') >= 300 then return; end if;
  insert into public.deal_events (deal_id, kind) values (did, 'share');
end $$;

-- Total de compartidos por promoción.
create or replace function public.share_counts()
returns table (deal_id uuid, shares bigint)
language sql stable security definer set search_path = public as $$
  select e.deal_id, count(*) from public.deal_events e where e.kind = 'share' group by e.deal_id
$$;

grant execute on function public.add_share(uuid), public.share_counts() to anon, authenticated;
