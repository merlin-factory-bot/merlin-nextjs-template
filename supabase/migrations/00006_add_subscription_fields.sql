-- Fix: trial_end referenced in code but missing from schema
alter table public.subscriptions add column if not exists trial_end timestamptz;

-- New: pause/resume support
alter table public.subscriptions add column if not exists paused_at timestamptz;

-- Update status enum to include 'paused'
alter type subscription_status add value if not exists 'paused';

-- Webhook event deduplication
create table if not exists public.webhook_events (
  id text primary key,  -- Stripe event ID (evt_xxx)
  event_type text not null,
  processed_at timestamptz not null default now()
);

-- RLS: webhook_events is server-only (service role), no user access
alter table public.webhook_events enable row level security;
