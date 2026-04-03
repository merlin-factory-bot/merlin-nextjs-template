-- API Module (conditional — only included when product has a public API)
-- This migration is copied into the product repo by the build skill
-- only when the product design spec indicates an API is needed.

-- API Keys
create table public.api_keys (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  key_hash text not null,
  key_prefix text not null,  -- 'sk_live_a3f2...' for display
  name text not null default 'Default',
  last_used_at timestamptz,
  revoked_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.api_keys enable row level security;
create policy "Users manage own API keys" on public.api_keys
  for all using (auth.uid() = user_id);

create index idx_api_keys_user_id on public.api_keys(user_id);
create index idx_api_keys_key_hash on public.api_keys(key_hash) where revoked_at is null;

-- Webhook Endpoints
-- signing_secret stores the plaintext HMAC key (NOT hashed like api_keys).
-- Webhook secrets are outbound signing keys — both server and recipient need
-- the raw value to generate/verify HMAC signatures. This is fundamentally
-- different from API keys where we hash-and-compare inbound credentials.
create table public.webhook_endpoints (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  url text not null,
  events text[] not null default '{}',
  signing_secret text not null,
  active boolean not null default true,
  consecutive_failures int not null default 0,
  created_at timestamptz not null default now()
);

alter table public.webhook_endpoints enable row level security;
-- Split policies: SELECT excludes signing_secret (use a view or server-side query).
-- INSERT/UPDATE/DELETE scoped to owner. SELECT returns all columns via RLS but
-- the signing_secret is only read server-side via service role client.
create policy "Users select own webhooks" on public.webhook_endpoints
  for select using (auth.uid() = user_id);
create policy "Users insert own webhooks" on public.webhook_endpoints
  for insert with check (auth.uid() = user_id);
create policy "Users update own webhooks" on public.webhook_endpoints
  for update using (auth.uid() = user_id);
create policy "Users delete own webhooks" on public.webhook_endpoints
  for delete using (auth.uid() = user_id);

-- View that excludes signing_secret for client-side queries
create view public.webhook_endpoints_safe as
  select id, user_id, url, events, active, consecutive_failures, created_at
  from public.webhook_endpoints;

create index idx_webhook_endpoints_user_id on public.webhook_endpoints(user_id);

-- Webhook Delivery Log
create table public.webhook_deliveries (
  id uuid primary key default gen_random_uuid(),
  endpoint_id uuid references public.webhook_endpoints(id) on delete cascade not null,
  event_type text not null,
  payload jsonb not null,
  status int,  -- HTTP response code
  attempts int not null default 0,
  last_attempt_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.webhook_deliveries enable row level security;
create policy "Users view own webhook deliveries" on public.webhook_deliveries
  for select using (
    endpoint_id in (
      select id from public.webhook_endpoints where user_id = auth.uid()
    )
  );

create index idx_webhook_deliveries_endpoint_id on public.webhook_deliveries(endpoint_id);
create index idx_webhook_deliveries_created_at on public.webhook_deliveries(created_at);

-- Atomic increment for delivery attempts (prevents race conditions)
create or replace function public.record_delivery_attempt(
  p_delivery_id uuid,
  p_status int default null
)
returns int
language plpgsql
as $$
declare
  v_attempts int;
begin
  update public.webhook_deliveries
  set attempts = attempts + 1,
      status = coalesce(p_status, status),
      last_attempt_at = now()
  where id = p_delivery_id
  returning attempts into v_attempts;
  return v_attempts;
end;
$$;
