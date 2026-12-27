-- Columnas que usa el juego Código Cooperativo para sus salas online.
-- Solo añade lo que falta: no borra nada y se puede ejecutar más de una vez.
alter table public.salas_cooperativas
  add column if not exists codigo_sala text unique,
  add column if not exists nombre_j1 text,
  add column if not exists nombre_j2 text,
  add column if not exists secreto_j1 text,
  add column if not exists secreto_j2 text,
  add column if not exists turno_pregunta_de integer default 1,
  add column if not exists resuelto_j1 boolean default false,
  add column if not exists resuelto_j2 boolean default false,
  add column if not exists fase text default 'configurar',
  add column if not exists historial jsonb default '[]'::jsonb;

-- La web ve las columnas nuevas al momento
notify pgrst, 'reload schema';
