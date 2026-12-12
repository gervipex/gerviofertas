-- GerviOfertas: apariencia (colores y estilo de botones) que se elige en Ajustes › Apariencia.
-- Si tu base ya existía, corre solo este archivo en Supabase > SQL Editor. Se puede volver a correr.
alter table public.settings add column if not exists theme jsonb;
grant select (theme) on public.settings to anon, authenticated;
grant update (theme) on public.settings to authenticated;
