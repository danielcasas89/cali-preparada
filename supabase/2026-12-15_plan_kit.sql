-- Plan familiar y kit de emergencia de cada ciudadano

create table if not exists public.planes_familiares (
  ciudadano_id  uuid primary key references public.ciudadanos(id) on delete cascade,
  datos         jsonb not null,
  actualizado   timestamptz not null default now()
);

create table if not exists public.kits_ciudadanos (
  ciudadano_id     uuid primary key references public.ciudadanos(id) on delete cascade,
  items            jsonb not null default '{}'::jsonb,
  ultima_revision  timestamptz,
  actualizado      timestamptz not null default now()
);

alter table public.planes_familiares enable row level security;
alter table public.kits_ciudadanos   enable row level security;
