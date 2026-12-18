-- GerviOfertas: «Retirar» saca la promoción de la tienda sin mandarla a «Por revisar».
-- Queda con el estado 'ret' (Retirada) y se vuelve a publicar con un toque desde el panel.
-- Si tu base ya existía, corre solo este archivo en Supabase > SQL Editor. Se puede volver a correr.

alter table public.deals drop constraint if exists deals_status_check;
alter table public.deals add constraint deals_status_check check (status in ('pub', 'pend', 'rej', 'ret'));

-- Las que antes se retiraron y quedaron esperando en «Por revisar» siguen ahí: revísalas en el panel.

-- En la actividad del equipo se ve «Retiró» y «Publicó de nuevo».
create or replace function public.deals_after_write() returns trigger
language plpgsql security definer set search_path = public as $$
declare who text; msg text;
begin
  who := coalesce(public.actor_name(), nullif(coalesce(new.submitted_by, ''), ''), 'Visitante');
  if tg_op = 'INSERT' then
    msg := case when new.status = 'pend' then 'Envió a revisión “' else 'Publicó “' end || new.title || '”';
  elsif tg_op = 'DELETE' then
    who := coalesce(public.actor_name(), 'Equipo');
    msg := 'Borró “' || old.title || '”';
  elsif new.status <> old.status then
    msg := case
      when new.status = 'pub' and old.status = 'ret' then 'Publicó de nuevo “'
      when new.status = 'pub' then 'Aprobó y publicó “'
      when new.status = 'rej' then 'Rechazó “'
      when new.status = 'ret' then 'Retiró de la tienda “'
      else 'Devolvió a revisión “' end || new.title || '”';
  else
    msg := 'Editó “' || new.title || '”';
  end if;
  insert into public.activity (actor, actor_name, action) values (auth.uid(), who, left(msg, 300));
  return null;
end $$;
