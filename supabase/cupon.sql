-- GerviOfertas: cupón de Amazon (el que se activa marcando la casilla «Aplicar cupón» en el producto).
-- Si tu base ya existía, corre solo este archivo en Supabase > SQL Editor. Se puede volver a correr.
-- coupon guarda {"off": 20, "type": "pct"} o {"off": 5, "type": "usd"}. Vacío (null) = sin cupón.
alter table public.deals add column if not exists coupon jsonb;
