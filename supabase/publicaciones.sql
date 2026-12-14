-- GerviOfertas: registro de promociones que ya salieron en una publicación (carrusel) de Instagram.
-- Corre este archivo en Supabase > SQL Editor. Se puede volver a correr.
-- Igual que las historias compartidas: solo el equipo las ve y las marca, y se borran solas si se borra la promoción.
create table if not exists public.ig_posts (
  deal_id uuid primary key references public.deals(id) on delete cascade,
  posted_at timestamptz not null default now(),
  posted_by uuid default auth.uid()
);
alter table public.ig_posts enable row level security;
drop policy if exists ig_posts_staff on public.ig_posts;
create policy ig_posts_staff on public.ig_posts for all to authenticated using (public.is_staff()) with check (public.is_staff());
grant select, insert, update, delete on public.ig_posts to authenticated;
revoke all on public.ig_posts from anon;
