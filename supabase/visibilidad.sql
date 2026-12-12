-- GerviOfertas: qué se muestra de cada promoción (Publicar › Mostrar en la publicación).
-- Si tu base ya existía, corre solo este archivo en Supabase > SQL Editor. Se puede volver a correr.
-- hide guarda lo que se oculta, por ejemplo {"exp": true, "was": true}. Vacío = se muestra todo.
alter table public.deals add column if not exists hide jsonb not null default '{}'::jsonb;
