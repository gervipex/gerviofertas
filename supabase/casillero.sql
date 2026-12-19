-- GerviOfertas: «Envío por casillero» (Amazon no envía el producto directo a Colombia; hay que comprarlo con la dirección de un casillero en EE. UU.).
-- Sale con su sello en la tienda, la ficha explica cómo comprarlo y hay un filtro «Por casillero».
-- Corre este archivo una vez en Supabase > SQL Editor. Se puede volver a correr.
alter table public.deals add column if not exists casillero boolean not null default false;
