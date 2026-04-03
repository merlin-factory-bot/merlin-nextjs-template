create table public.consent_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  analytics_enabled boolean not null default false,
  marketing_enabled boolean not null default false,
  do_not_sell boolean not null default false,
  gpc_detected boolean not null default false,
  consent_version text not null default '1.0',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(user_id)
);

alter table public.consent_records enable row level security;
create policy "Users manage own consent" on public.consent_records
  for all using (auth.uid() = user_id);

create table public.deletion_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'completed', 'failed')),
  requested_at timestamptz not null default now(),
  confirmed_at timestamptz,
  completed_at timestamptz,
  stripe_deleted boolean not null default false,
  jitsu_suppressed boolean not null default false,
  error_log text,
  created_at timestamptz not null default now()
);

alter table public.deletion_requests enable row level security;
create policy "Users see own deletion requests" on public.deletion_requests
  for select using (auth.uid() = user_id);
