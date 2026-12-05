-- Optional Managed Postgres / Supabase Schema for Cyberzi Operation Zero
-- Keeps rubric weights & facilitator actions strictly server-side (service_role only).

create table if not exists public.opzero_sessions (
  code text primary key,
  case_title text not null default 'CASE 001: THE SILENT BREACH',
  status text not null check (status in ('waiting', 'active', 'paused', 'ended')) default 'active',
  outcome_revealed boolean not null default false,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '12 hours')
);

create table if not exists public.opzero_participants (
  id uuid primary key default gen_random_uuid(),
  session_code text not null references public.opzero_sessions(code) on delete cascade,
  display_name text not null check (char_length(display_name) between 2 and 32),
  role text not null check (role in ('threat-intel', 'forensics', 'incident-response', 'soc')),
  case_state jsonb not null default '{}'::jsonb,
  joined_at timestamptz not null default now()
);

create table if not exists public.opzero_submissions (
  id uuid primary key default gen_random_uuid(),
  participant_id uuid not null references public.opzero_participants(id) on delete cascade,
  question_index integer not null check (question_index between 0 and 4),
  choice_id text not null check (choice_id in ('A', 'B', 'C', 'D', 'E', 'F')),
  consequence text not null,
  created_at timestamptz not null default now(),
  unique (participant_id, question_index)
);

create table if not exists public.opzero_evaluations (
  participant_id uuid primary key references public.opzero_participants(id) on delete cascade,
  total_score integer not null check (total_score between 0 and 100),
  performance_level text not null,
  dimensions jsonb not null,
  summary text not null,
  created_at timestamptz not null default now()
);

-- Enable Row Level Security and block direct client writes to protect against score tampering
alter table public.opzero_sessions enable row level security;
alter table public.opzero_participants enable row level security;
alter table public.opzero_submissions enable row level security;
alter table public.opzero_evaluations enable row level security;

create policy "Public read session metadata"
  on public.opzero_sessions for select using (true);
