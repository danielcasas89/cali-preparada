-- Inicio de sesión de ciudadanos con correo y contraseña
-- Ejecutar UNA vez en Supabase (SQL Editor) ANTES de publicar el cambio.

-- 1. Columna para el hash de la contraseña (bcrypt). La contraseña nunca se guarda en texto.
alter table public.ciudadanos add column if not exists clave_hash text;

-- 2. Un correo por cuenta (sin distinguir mayúsculas).
--    Si este paso falla por correos repetidos, revíselos con:
--    select lower(email), count(*) from public.ciudadanos group by 1 having count(*) > 1;
create unique index if not exists ciudadanos_email_unico on public.ciudadanos (lower(email));

-- 3. (Opcional) Dar contraseña a una cuenta creada antes de este cambio.
--    Cambie el correo y la contraseña antes de ejecutarlo:
-- update public.ciudadanos
--    set clave_hash = extensions.crypt('ContraseñaTemporal123', extensions.gen_salt('bf'))
--  where lower(email) = lower('correo@ejemplo.com');
