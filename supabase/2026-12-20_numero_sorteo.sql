-- Número de 3 cifras (000–999) para el sorteo, único por ciudadano

alter table public.ciudadanos add column if not exists numero_sorteo char(3) unique check (numero_sorteo ~ '^[0-9]{3}$');

-- Asigna al azar un número libre. Devuelve el que ya tenga, o null si se agotaron los 1.000.
create or replace function public.asignar_numero_sorteo(p_ciudadano uuid)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  n text;
begin
  select numero_sorteo into n from ciudadanos where id = p_ciudadano;
  if n is not null then return n; end if;

  for intento in 1..20 loop
    select lpad(x::text, 3, '0') into n
      from generate_series(0, 999) x
     where not exists (select 1 from ciudadanos c where c.numero_sorteo = lpad(x::text, 3, '0'))
     order by random()
     limit 1;
    if n is null then return null; end if;
    begin
      update ciudadanos set numero_sorteo = n where id = p_ciudadano and numero_sorteo is null;
      return n;
    exception when unique_violation then
      -- otro registro tomó el mismo número al mismo tiempo: se intenta con otro
    end;
  end loop;
  return null;
end;
$$;

-- Solo el servidor de la app puede asignar números
revoke execute on function public.asignar_numero_sorteo(uuid) from public, anon, authenticated;

-- Números para quienes ya estaban registrados (en orden de registro)
select public.asignar_numero_sorteo(id) from public.ciudadanos where numero_sorteo is null order by fecha_registro;
