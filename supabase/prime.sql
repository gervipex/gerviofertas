-- GerviOfertas: oferta «Solo Prime» (el precio de oferta es solo para miembros Prime; sale con su sello en la tienda y en Instagram).
-- Corre este archivo una vez en Supabase > SQL Editor. Se puede volver a correr.
alter table public.deals add column if not exists prime_only boolean not null default false;
