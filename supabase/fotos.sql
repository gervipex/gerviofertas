-- GerviOfertas: varias fotos por promoción (galería en la ficha del producto).
-- Si tu base ya existía, corre solo este archivo en Supabase > SQL Editor. Se puede volver a correr.
-- images guarda la lista de links de las fotos: ["https://...", "https://..."]. La primera es la principal (image_url).
alter table public.deals add column if not exists images jsonb;
