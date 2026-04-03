-- Add product_updates_enabled to consent_records for notification preferences
alter table public.consent_records
  add column if not exists product_updates_enabled boolean not null default true;
