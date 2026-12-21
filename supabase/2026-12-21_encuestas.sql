-- Encuesta del programa respondida desde el portal ciudadano

create table if not exists public.encuestas_ciudadanos (
  ciudadano_id        uuid primary key references public.ciudadanos(id) on delete cascade,
  respuestas          jsonb not null default '{}'::jsonb,
  autoriza_datos      boolean not null default false,
  autoriza_sensibles  boolean not null default false,
  autoriza_contacto   boolean not null default false,
  paso                smallint not null default 0,
  completa            boolean not null default false,
  creado              timestamptz not null default now(),
  actualizado         timestamptz not null default now(),
  completada          timestamptz
);

alter table public.encuestas_ciudadanos enable row level security;
