-- template/supabase/migrations/00004_create_auth_attempts.sql
--
-- Track failed login attempts for account lockout.
-- Conditional: only used when email/password auth is enabled.

create table public.auth_attempts (
  id bigint generated always as identity primary key,
  email text not null,
  attempt_count int not null default 1,
  first_attempt_at timestamptz not null default now(),
  locked_until timestamptz,
  lockout_count int not null default 0
);

create unique index auth_attempts_email_idx on public.auth_attempts (email);

alter table public.auth_attempts enable row level security;

create or replace function public.check_login_attempt(
  p_email text,
  p_max_attempts int default 5,
  p_window_minutes int default 15,
  p_initial_lockout_minutes int default 30,
  p_progressive_multiplier int default 2,
  p_max_lockout_minutes int default 120
) returns jsonb as $$
declare
  v_record public.auth_attempts%rowtype;
  v_now timestamptz := now();
  v_lockout_minutes int;
begin
  select * into v_record
  from public.auth_attempts
  where email = p_email
  for update;

  if not found then
    insert into public.auth_attempts (email, attempt_count, first_attempt_at)
    values (p_email, 1, v_now)
    on conflict (email) do update
    set attempt_count = 1, first_attempt_at = v_now, locked_until = null;

    return jsonb_build_object('locked', false, 'locked_until', null, 'attempt_count', 1);
  end if;

  if v_record.locked_until is not null and v_now < v_record.locked_until then
    return jsonb_build_object(
      'locked', true,
      'locked_until', v_record.locked_until,
      'attempt_count', v_record.attempt_count
    );
  end if;

  if v_now > v_record.first_attempt_at + (p_window_minutes || ' minutes')::interval then
    update public.auth_attempts
    set attempt_count = 1, first_attempt_at = v_now, locked_until = null
    where email = p_email;

    return jsonb_build_object('locked', false, 'locked_until', null, 'attempt_count', 1);
  end if;

  if v_record.attempt_count + 1 >= p_max_attempts then
    v_lockout_minutes := least(
      p_initial_lockout_minutes * power(p_progressive_multiplier, v_record.lockout_count),
      p_max_lockout_minutes
    );

    update public.auth_attempts
    set attempt_count = v_record.attempt_count + 1,
        locked_until = v_now + (v_lockout_minutes || ' minutes')::interval,
        lockout_count = v_record.lockout_count + 1
    where email = p_email;

    return jsonb_build_object(
      'locked', true,
      'locked_until', v_now + (v_lockout_minutes || ' minutes')::interval,
      'attempt_count', v_record.attempt_count + 1
    );
  end if;

  update public.auth_attempts
  set attempt_count = v_record.attempt_count + 1
  where email = p_email;

  return jsonb_build_object(
    'locked', false,
    'locked_until', null,
    'attempt_count', v_record.attempt_count + 1
  );
end;
$$ language plpgsql security definer;

create or replace function public.reset_login_attempts(p_email text) returns void as $$
begin
  delete from public.auth_attempts where email = p_email;
end;
$$ language plpgsql security definer;
