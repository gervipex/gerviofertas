-- GerviOfertas: fijar una promoción de primera en la tienda (Promociones › 📌 Fijar).
-- Si tu base ya existía, corre solo este archivo en Supabase > SQL Editor. Se puede volver a correr.
alter table public.deals add column if not exists pinned_at timestamptz;

-- Solo el equipo puede fijar: si un visitante envía una promoción, nunca llega fijada.
create or replace function public.deals_guard_pin() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_staff() then new.pinned_at := null; end if;
  return new;
end $$;
drop trigger if exists deals_guard_pin on public.deals;
create trigger deals_guard_pin before insert on public.deals
  for each row execute function public.deals_guard_pin();
