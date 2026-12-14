-- GerviOfertas · ajustes de seguridad (avisos del "Security Advisor" de Supabase)
-- Cópialo completo en Supabase > SQL Editor > New query y pulsa "Run".
-- Se puede volver a correr: no borra datos ni cambia cómo funciona la tienda.

-- 1) "Function Search Path Mutable": fija dónde buscan tablas estas dos funciones.
alter function public.is_staff() set search_path = public;
alter function public.is_admin() set search_path = public;

-- 2) "Public Bucket Allows Listing": cualquiera podía pedir la lista de todas las fotos subidas.
--    Las fotos se siguen viendo igual (el bucket es público por link); solo el equipo puede listarlas.
drop policy if exists "imagenes: todos ven" on storage.objects;
drop policy if exists "imagenes: equipo ve" on storage.objects;
create policy "imagenes: equipo ve" on storage.objects for select
  using (bucket_id = 'deal-images' and public.is_staff());

-- 3) "RLS Policy Always True" en promociones: los visitantes siguen pudiendo enviar promociones,
--    pero la regla ahora dice explícitamente que lo que envía un visitante queda sin dueño
--    (el disparador deals_before_write ya lo forzaba así).
drop policy if exists "deals: cualquiera envía" on public.deals;
create policy "deals: cualquiera envía" on public.deals for insert
  with check (public.is_staff() or created_by is null);

-- 4) "Public Can Execute SECURITY DEFINER Function": quita el acceso a funciones internas
--    que nadie de afuera necesita llamar.
--    Si alguna no existe en tu base (porque no corriste ese archivo), simplemente se salta.
do $$
declare f text;
begin
  -- Funciones internas: solo las usan otras funciones o disparadores.
  foreach f in array array['public.actor_name()', 'public.handle_new_user()', 'public.deals_before_write()',
    'public.deals_after_write()', 'public.profiles_guard()', 'public.deals_guard_pin()'] loop
    if to_regprocedure(f) is not null then
      execute format('revoke execute on function %s from public, anon, authenticated', f);
    end if;
  end loop;
  -- Funciones del panel: solo para quien inició sesión (adentro igual revisan que sea del equipo).
  foreach f in array array['public.log_action(text)', 'public.touch_login()'] loop
    if to_regprocedure(f) is not null then
      execute format('revoke execute on function %s from public, anon', f);
      execute format('grant execute on function %s to authenticated', f);
    end if;
  end loop;
end $$;

-- Quedan a propósito abiertas para los visitantes (la tienda las necesita sin iniciar sesión),
-- y cada una valida y limita el abuso por dentro:
--   add_click, add_view, add_share, add_comment, toggle_reaction, deal_stats,
--   share_counts, my_reactions, deal_visible, my_role.
-- El Security Advisor las seguirá mostrando como aviso amarillo: es esperado.
