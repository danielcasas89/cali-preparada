-- Recuperación de contraseña de ciudadanos
-- Ejecutar UNA vez en Supabase (SQL Editor) ANTES de publicar el cambio.

-- Se guarda solo el hash (SHA-256) del enlace de recuperación, su vencimiento y cuándo se pidió.
alter table public.ciudadanos add column if not exists reset_hash text;
alter table public.ciudadanos add column if not exists reset_expira timestamptz;
alter table public.ciudadanos add column if not exists reset_creado timestamptz;

create index if not exists ciudadanos_reset_hash on public.ciudadanos (reset_hash) where reset_hash is not null;
