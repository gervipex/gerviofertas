-- GerviOfertas: subcategorías para las promociones (Moda › Ropa deportiva, Hogar › Cocina, etc.).
-- Córrelo una vez en Supabase › SQL Editor. Es seguro correrlo más de una vez.
-- La categoría de siempre se queda igual; la subcategoría nueva se guarda aparte y es opcional.

alter table public.deals add column if not exists subcat text;
alter table public.deals drop constraint if exists deals_subcat_check;
alter table public.deals add constraint deals_subcat_check check (subcat is null or subcat ~ '^[a-z]{2,20}$');
