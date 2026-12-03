-- Optional PostgreSQL / Supabase schema for multi-instance serverless deployment
-- Run this inside your Supabase SQL editor if deploying to Vercel + Supabase.

create table if not exists public.oz_sessions (
  code text primary key,
  title text not null,
  status text not null check (status in ('waiting', 'active', 'paused', 'ended')),
  outcome_revealed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  expires_at timestamptz not null
);

create table if not exists public.oz_participants (
  id uuid primary key default gen_random_uuid(),
  session_code text not null references public.oz_sessions(code) on delete cascade,
  display_name text not null,
  role text not null check (role in ('threat-intel', 'forensics', 'incident-response', 'soc')),
  flags_json jsonb not null default '[]'::jsonb,
  current_order int not null default 1,
  total_score numeric not null default 0,
  completed_at timestamptz,
  joined_at timestamptz not null default now()
);

create index if not exists idx_oz_participants_session on public.oz_participants(session_code);

create table if not exists public.oz_answers (
  id uuid primary key default gen_random_uuid(),
  participant_id uuid not null references public.oz_participants(id) on delete cascade,
  session_code text not null references public.oz_sessions(code) on delete cascade,
  question_id text not null,
  question_order int not null,
  choice_id text not null,
  score_earned numeric not null,
  consequence text not null,
  answered_at timestamptz not null default now(),
  unique (participant_id, question_id)
);

create index if not exists idx_oz_answers_session on public.oz_answers(session_code);

-- Row-Level Security: lock direct anon client access so all scoring and facilitator
-- mutations go strictly through server-side API endpoints using service_role.
alter table public.oz_sessions enable row level security;
alter table public.oz_participants enable row level security;
alter table public.oz_answers enable row level security;
