-- template/supabase/migrations/00003_create_rate_limits.sql
--
-- Supabase-backed rate limiting for Vercel serverless functions.
-- Atomic check-and-increment via Postgres function (no Redis needed).

create table public.rate_limits (
  id bigint generated always as identity primary key,
  identifier text not null,
  endpoint text not null,
  request_count int not null default 1,
  window_start timestamptz not null default now(),
  window_minutes int not null default 1
);

create unique index rate_limits_identifier_endpoint_idx
  on public.rate_limits (identifier, endpoint);

alter table public.rate_limits enable row level security;

create or replace function public.check_rate_limit(
  p_identifier text,
  p_endpoint text,
  p_max_requests int,
  p_window_minutes int
) returns jsonb as $$
declare
  v_record public.rate_limits%rowtype;
  v_now timestamptz := now();
  v_remaining int;
begin
  select * into v_record
  from public.rate_limits
  where identifier = p_identifier and endpoint = p_endpoint
  for update;

  if not found then
    insert into public.rate_limits (identifier, endpoint, request_count, window_start, window_minutes)
    values (p_identifier, p_endpoint, 1, v_now, p_window_minutes)
    on conflict (identifier, endpoint) do update
    set request_count = 1, window_start = v_now, window_minutes = p_window_minutes;

    return jsonb_build_object(
      'allowed', true,
      'remaining', p_max_requests - 1,
      'reset_at', extract(epoch from v_now + (p_window_minutes || ' minutes')::interval)::bigint
    );
  end if;

  if v_now >= v_record.window_start + (v_record.window_minutes || ' minutes')::interval then
    update public.rate_limits
    set request_count = 1, window_start = v_now, window_minutes = p_window_minutes
    where identifier = p_identifier and endpoint = p_endpoint;

    return jsonb_build_object(
      'allowed', true,
      'remaining', p_max_requests - 1,
      'reset_at', extract(epoch from v_now + (p_window_minutes || ' minutes')::interval)::bigint
    );
  end if;

  if v_record.request_count >= p_max_requests then
    return jsonb_build_object(
      'allowed', false,
      'remaining', 0,
      'reset_at', extract(epoch from v_record.window_start + (v_record.window_minutes || ' minutes')::interval)::bigint
    );
  end if;

  update public.rate_limits
  set request_count = request_count + 1
  where identifier = p_identifier and endpoint = p_endpoint;

  v_remaining := p_max_requests - v_record.request_count - 1;

  return jsonb_build_object(
    'allowed', true,
    'remaining', v_remaining,
    'reset_at', extract(epoch from v_record.window_start + (v_record.window_minutes || ' minutes')::interval)::bigint
  );
end;
$$ language plpgsql security definer;

create or replace function public.cleanup_rate_limits() returns void as $$
begin
  delete from public.rate_limits
  where now() >= window_start + (window_minutes || ' minutes')::interval;
end;
$$ language plpgsql security definer;
