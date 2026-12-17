-- GerviOfertas: de dónde salió la fecha de vencimiento de cada promoción.
-- Si tu base ya existía, corre solo este archivo en Supabase > SQL Editor. Se puede volver a correr.
-- 'link'   = la trajo el lector del link (suele ser el día en que vence el código).
-- 'manual' = la puso alguien del equipo (o se renovó desde «Renovar»).
-- Vacío     = promociones anteriores a este cambio, o enviadas por visitantes.
alter table public.deals add column if not exists exp_src text;
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'deals_exp_src_check') then
    alter table public.deals add constraint deals_exp_src_check check (exp_src is null or exp_src in ('link', 'manual'));
  end if;
end $$;
