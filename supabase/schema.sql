-- Managed Postgres / Supabase Schema for Cyberzi Platform (Vercel + Supabase)
-- Keeps rubric weights, user credentials, and facilitator actions strictly server-side (service_role only).

create table if not exists public.users (
  id text primary key,
  username text unique not null,
  display_name text not null,
  password_hash text not null,
  created_at text not null
);

create table if not exists public.user_progress (
  user_id text primary key references public.users(id) on delete cascade,
  progress_json text not null,
  updated_at text not null
);

create table if not exists public.opzero_sessions (
  code text primary key,
  case_title text not null default 'CASE 001: THE SILENT BREACH',
  status text not null check (status in ('waiting', 'active', 'paused', 'ended')) default 'active',
  outcome_revealed boolean not null default false,
  created_at text not null,
  expires_at bigint not null
);

create table if not exists public.opzero_participants (
  id text primary key,
  session_code text not null references public.opzero_sessions(code) on delete cascade,
  display_name text not null,
  role text not null check (role in ('threat-intel', 'forensics', 'soc', 'ops-lead')),
  difficulty text not null default 'intermediate',
  answers_json text not null default '[]',
  consequences_json text not null default '[]',
  case_state_json text not null default '{}',
  evaluation_json text,
  joined_at text not null,
  updated_at text not null
);

-- Safe migrations if an earlier opzero_participants table already existed
alter table public.opzero_participants add column if not exists difficulty text not null default 'intermediate';
alter table public.opzero_participants add column if not exists answers_json text not null default '[]';
alter table public.opzero_participants add column if not exists consequences_json text not null default '[]';
alter table public.opzero_participants add column if not exists case_state_json text not null default '{}';
alter table public.opzero_participants add column if not exists evaluation_json text;
alter table public.opzero_participants add column if not exists updated_at text not null default '';

create index if not exists idx_opzero_participants_session on public.opzero_participants(session_code);

create table if not exists public.radar_cache (
  cache_key text primary key,
  payload_json text not null,
  fetched_at bigint not null,
  status text not null
);

-- Enable Row Level Security and block direct anon/client reads/writes (service_role bypasses RLS)
alter table public.users enable row level security;
alter table public.user_progress enable row level security;
alter table public.opzero_sessions enable row level security;
alter table public.opzero_participants enable row level security;
alter table public.radar_cache enable row level security;
