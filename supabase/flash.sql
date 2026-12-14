-- GerviOfertas: oferta flash (promoción que dura poco; sale con ⚡ en la tienda y en Instagram).
-- Corre este archivo una vez en Supabase > SQL Editor. Se puede volver a correr.
alter table public.deals add column if not exists flash boolean not null default false;
