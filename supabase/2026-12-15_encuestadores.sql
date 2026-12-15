-- Encuestadores del proyecto (verificación pública por cédula)

create table if not exists public.encuestadores (
  id         uuid primary key default gen_random_uuid(),
  cedula     text not null unique check (cedula ~ '^[0-9]{5,12}$'),
  nombre     text not null,
  rol        text not null default 'Encuestador/a',
  foto_path  text,
  activo     boolean not null default true,
  creado     timestamptz not null default now()
);

alter table public.encuestadores enable row level security;

-- Fotos (privadas: se muestran con enlaces temporales)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('encuestadores', 'encuestadores', false, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

-- Los encuestadores se cargan aparte (datos personales: no van en el repositorio).
