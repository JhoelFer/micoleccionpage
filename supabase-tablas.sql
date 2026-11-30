-- Pegar esto en Supabase -> SQL Editor -> New query -> Run
create table if not exists users (
  id text primary key,
  name text,
  email text unique,
  "passwordHash" text,
  "passwordSalt" text
);
create table if not exists sneakers (
  id text primary key,
  "ownerId" text,
  name text,
  brand text,
  colorway text,
  size text,
  condition text,
  "purchaseDate" text,
  "paidPrice" numeric,
  "marketPrice" numeric,
  store text,
  location text,
  notes text,
  status text,
  favorite boolean default false,
  uses integer default 0,
  "photoSource" text,
  "photoNote" text,
  "photoData" text
);
-- Permitir que la app lea y escriba sin login de Supabase (la app ya tiene su propio login)
alter table users disable row level security;
alter table sneakers disable row level security;
