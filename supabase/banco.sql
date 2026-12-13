-- GerviOfertas: código de banco temporal (Publicar › Código de banco).
-- Si tu base ya existía, corre solo este archivo en Supabase > SQL Editor. Se puede volver a correr.
-- bank guarda {"name": "Bancolombia", "code": "BANCO15", "off": 15, "until": "2026-12-15"}. Vacío (null) = sin código de banco.
alter table public.deals add column if not exists bank jsonb;
