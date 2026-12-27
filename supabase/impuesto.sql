-- GerviOfertas: impuesto a las compras del exterior (IVA en Colombia).
-- Si tu base ya existía, corre solo este archivo en Supabase > SQL Editor. Se puede volver a correr.
-- Los precios se siguen guardando sin impuesto: la tienda lo suma al mostrarlos. Se maneja en Ajustes.
alter table public.settings add column if not exists tax_on boolean not null default true;
alter table public.settings add column if not exists tax_rate numeric(5, 2) not null default 19 check (tax_rate >= 0 and tax_rate <= 100);
alter table public.settings add column if not exists tax_ship numeric(6, 2) not null default 13 check (tax_ship >= 0 and tax_ship <= 200);
grant select (tax_on, tax_rate, tax_ship) on public.settings to anon, authenticated;
grant update (tax_on, tax_rate, tax_ship) on public.settings to authenticated;
