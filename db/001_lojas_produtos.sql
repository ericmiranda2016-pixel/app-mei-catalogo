-- Pacote 2A — lojas e produtos na nuvem (Neon Postgres)
-- Regras: dinheiro em centavos (inteiro), soft delete, dono = sub do JWT
-- (Managed Better Auth). Migração numerada: nunca editar depois de aplicada.

create extension if not exists pgcrypto;

create table public.lojas (
  id          uuid primary key default gen_random_uuid(),
  dono_id     text not null default (auth.user_id()),
  slug        text not null unique
              check (slug ~ '^[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$'),
  nome        text not null check (char_length(nome) between 1 and 80),
  cidade      text check (char_length(cidade) <= 60),
  whatsapp    text check (whatsapp ~ '^[0-9]{10,15}$'),
  cor         text not null default '#7c3a5c' check (cor ~ '^#[0-9a-fA-F]{6}$'),
  horario     jsonb not null default '{"abre":"08:00","fecha":"18:00","dias":[1,2,3,4,5,6]}'::jsonb,
  ativa       boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index lojas_dono_idx on public.lojas (dono_id);

create table public.produtos (
  id          uuid primary key default gen_random_uuid(),
  loja_id     uuid not null references public.lojas(id) on delete cascade,
  nome        text not null check (char_length(nome) between 1 and 100),
  preco_cents integer not null check (preco_cents >= 0),
  descricao   text check (char_length(descricao) <= 300),
  foto_url    text,
  categoria   text check (char_length(categoria) <= 40),
  estoque     integer check (estoque is null or estoque >= 0),
  ativo       boolean not null default true,
  deleted_at  timestamptz,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index produtos_loja_idx on public.produtos (loja_id)
  where deleted_at is null;

-- updated_at sempre do servidor, nunca do relógio do celular
create or replace function public.toca_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

create trigger lojas_updated_at before update on public.lojas
  for each row execute function public.toca_updated_at();
create trigger produtos_updated_at before update on public.produtos
  for each row execute function public.toca_updated_at();
