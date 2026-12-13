-- Test fixture for stream 6 (worker and clients). Never applied to a real project.
-- The smallest copy of the tables, columns and functions the jobs rely on, with the SAME names as the
-- real migrations (stream 1: 1010, 1020, 1070; stream 2: 2010, 2020, 2030, 2040; stream 3: 3000;
-- stream 4: 4020, 4070, 4080). Function bodies of service_set_entitlement, lift_hold_reasons,
-- coach_take_message, coach_record_usage and purge_removed_saved_workouts are copied from those files.
-- Row level security is left out: the worker runs as the service, which bypasses it.
-- Assumed, not yet in any stream: public.body_weight_logs, and coach_messages.model, tokens_in,
-- tokens_out, cost_cents (asked of stream 4). auth.users.email_confirmed_at is in real Supabase.

drop schema if exists public cascade;
drop schema if exists auth cascade;
drop schema if exists private cascade;
create schema public;
create schema auth;
create schema private;
create extension if not exists pgcrypto;

create table auth.users (
  id uuid primary key default gen_random_uuid(),
  email text unique,
  email_confirmed_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  profile_name text not null default 'Lifter',
  tag_number smallint not null default 1,
  phone text,
  birth_year smallint,
  time_zone text not null default 'UTC',
  free_tag_choice boolean not null default false,
  created_at timestamptz not null default now()
);

create or replace function private.today_for(uid uuid) returns date language sql stable set search_path = '' as $$
  select (now() at time zone coalesce((select p.time_zone from public.profiles p where p.id = uid), 'UTC'))::date
$$;

-- 1020_plan.sql
create table public.entitlements (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  plan text not null default 'free' check (plan in ('free', 'pro')),
  billing_period text check (billing_period in ('monthly', 'yearly')),
  store text check (store in ('app_store', 'play_store', 'web')),
  will_renew boolean not null default false,
  renews_at timestamptz,
  ends_at timestamptz,
  payment_problem boolean not null default false,
  pro_since timestamptz,
  updated_at timestamptz not null default now(),
  check (plan = 'pro' or (billing_period is null and pro_since is null))
);
create or replace function private.set_updated_at() returns trigger language plpgsql as $$
begin new.updated_at := now(); return new; end $$;
create trigger entitlements_updated_at before update on public.entitlements
  for each row execute function private.set_updated_at();

create table public.pro_periods (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  started_at timestamptz not null,
  ended_at timestamptz,
  billing_period text check (billing_period in ('monthly', 'yearly')),
  store text check (store in ('app_store', 'play_store', 'web')),
  created_at timestamptz not null default now(),
  check (ended_at is null or ended_at >= started_at)
);
create unique index pro_periods_one_open on public.pro_periods (user_id) where ended_at is null;

create table public.billing_events (
  id text primary key,
  user_id uuid references public.profiles (id) on delete cascade,
  kind text not null,
  payload jsonb not null,
  received_at timestamptz not null default now(),
  processed_at timestamptz
);

create table public.pro_end_notices (
  user_id uuid not null references public.profiles (id) on delete cascade,
  period_ends_at timestamptz not null,
  days_before smallint not null check (days_before in (30, 14, 3)),
  channel text not null check (channel in ('email', 'push')),
  sent_at timestamptz not null default now(),
  primary key (user_id, period_ends_at, days_before, channel)
);

-- GYM-289.1: the Pro-for-everyone switch (migration 11600). Seeded OFF in this stand-in so the Free and Pro
-- tests keep their meaning; the tests that are about the switch turn it on.
create table private.app_switches (
  name text primary key,
  enabled boolean not null,
  note text not null default '',
  updated_at timestamptz not null default now()
);
insert into private.app_switches (name, enabled, note) values ('pro_for_everyone', false, 'test stand-in');
create or replace function public.pro_for_everyone() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce((select s.enabled from private.app_switches s where s.name = 'pro_for_everyone'), false)
$$;
create or replace function public.service_set_pro_for_everyone(turn_on boolean) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  update private.app_switches set enabled = turn_on, updated_at = now() where name = 'pro_for_everyone';
  return turn_on;
end $$;
create or replace function private.has_paid_pro(uid uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce((
    select e.plan = 'pro' and (e.ends_at is null or e.ends_at > now())
    from public.entitlements e where e.user_id = uid
  ), false)
$$;
create or replace function private.is_pro(uid uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select case
    when uid is null then false
    when public.pro_for_everyone() then exists (select 1 from public.profiles p where p.id = uid)
    else private.has_paid_pro(uid)
  end
$$;

create or replace function public.service_set_entitlement(
  target uuid, new_plan text, new_billing_period text default null, new_store text default null,
  new_will_renew boolean default false, new_renews_at timestamptz default null, new_ends_at timestamptz default null,
  new_payment_problem boolean default false, at_time timestamptz default now()
) returns public.entitlements
language plpgsql security definer set search_path = '' as $$
declare
  was text;
  result public.entitlements;
begin
  if new_plan not in ('free', 'pro') then
    raise exception 'Unknown plan: %', new_plan using hint = 'bad_plan';
  end if;
  if not exists (select 1 from public.profiles p where p.id = target) then
    raise exception 'No profile for this account' using hint = 'no_profile';
  end if;
  select e.plan into was from public.entitlements e where e.user_id = target for update;
  insert into public.entitlements as e (user_id, plan, billing_period, store, will_renew, renews_at, ends_at, payment_problem, pro_since)
  values (target, new_plan, case when new_plan = 'pro' then new_billing_period end,
          new_store, new_will_renew, new_renews_at, new_ends_at, new_payment_problem,
          case when new_plan = 'pro' then at_time end)
  on conflict (user_id) do update set
    plan = excluded.plan, billing_period = excluded.billing_period, store = excluded.store,
    will_renew = excluded.will_renew, renews_at = excluded.renews_at, ends_at = excluded.ends_at,
    payment_problem = excluded.payment_problem,
    pro_since = case when excluded.plan = 'pro' and e.plan = 'pro' then e.pro_since
                     when excluded.plan = 'pro' then at_time end
  returning * into result;
  if new_plan = 'pro' and coalesce(was, 'free') <> 'pro' then
    insert into public.pro_periods (user_id, started_at, billing_period, store)
    values (target, at_time, new_billing_period, new_store);
    update public.profiles set free_tag_choice = true where id = target;
  elsif new_plan = 'pro' then
    update public.pro_periods set billing_period = new_billing_period, store = new_store
    where user_id = target and ended_at is null;
  elsif new_plan = 'free' and was = 'pro' then
    update public.pro_periods set ended_at = greatest(at_time, started_at)
    where user_id = target and ended_at is null;
    update public.profiles set free_tag_choice = false where id = target;
  end if;
  return result;
end $$;

-- 1070_notifications.sql
create table public.notification_prefs (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  push_enabled boolean not null default true,
  pro_ending boolean not null default true,
  updated_at timestamptz not null default now()
);
create table public.push_tokens (
  token text primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  platform text not null check (platform in ('ios', 'android', 'web')),
  created_at timestamptz not null default now()
);

-- 1060_workout_settings.sql
create table public.workout_settings (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  goal text not null default 'muscle_size',
  style text not null default 'straight'
);

-- 3000_catalog.sql
create table public.exercises (id text primary key);

-- 2010_workout_sessions.sql
create table public.workout_sessions (
  id uuid primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  status text not null default 'finished' check (status in ('planned', 'in_progress', 'finished', 'stopped')),
  started_at timestamptz,
  logged_on_pro boolean,
  deleted_at timestamptz
);
create table public.session_exercises (
  session_id uuid not null references public.workout_sessions (id) on delete cascade,
  exercise_id text not null,
  user_id uuid not null,
  position integer not null default 0,
  deleted_at timestamptz,
  primary key (session_id, exercise_id)
);
create table public.set_logs (
  id uuid primary key,
  user_id uuid not null,
  session_id uuid not null references public.workout_sessions (id) on delete cascade,
  exercise_id text not null,
  set_number integer not null default 1,
  weight numeric(5, 1) not null default 0,
  unit text not null check (unit in ('lb', 'kg')),
  reps numeric(4, 1) not null,
  done boolean not null default false,
  logged_at timestamptz,
  logged_on_pro boolean,
  held_for_review boolean not null default false,
  -- 11915_set_data.sql (GYM-915)
  warm_up boolean not null default false,
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  check (not done or logged_at is not null)
);

-- 2040_training_functions.sql
create or replace function public.training_convert(p_weight numeric, p_from text, p_to text) returns numeric
language sql immutable set search_path = '' as $$
  select case when p_from = p_to then p_weight when p_from = 'lb' then p_weight * 0.45359237 else p_weight / 0.45359237 end
$$;
-- 2020_favorites.sql
create table public.favorites (
  user_id uuid not null references auth.users (id) on delete cascade,
  exercise_id text not null,
  deleted_at timestamptz,
  primary key (user_id, exercise_id)
);

-- 2030_saved_workouts.sql
create table public.saved_workouts (
  id uuid primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null default '',
  removed_at timestamptz
);
create or replace function public.purge_removed_saved_workouts(p_now timestamptz default now())
returns integer language plpgsql security invoker set search_path = '' as $$
declare gone integer;
begin
  delete from public.saved_workouts where removed_at is not null and removed_at <= p_now - interval '90 days';
  get diagnostics gone = row_count;
  return gone;
end $$;

-- Not yet in any stream (assumed by the ranks job and the coach; read only when it exists).
create table public.body_weight_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  weight numeric(5, 1) not null,
  unit text not null check (unit in ('lb', 'kg')),
  logged_at timestamptz not null default now()
);

-- 4020_contacts_and_invites.sql
create table public.findable_hashes (
  user_id uuid not null references auth.users (id) on delete cascade,
  kind text not null check (kind in ('email', 'phone')),
  hash text not null check (hash ~ '^[0-9a-f]{64}$'),
  created_at timestamptz not null default now(),
  primary key (user_id, kind, hash)
);

-- 4070_leaderboard.sql
create table public.leaderboard_rows (
  user_id uuid not null references auth.users (id) on delete cascade,
  exercise_id text not null,
  range_key text not null check (range_key in ('1d', '7d', '30d', '90d', '180d', '275d', '1y', '2y', '3y', '4y', '5y')),
  best_weight numeric(6, 1) not null default 0,
  best_reps integer not null default 0,
  moved numeric(14, 1) not null default 0,
  body_weight_lb numeric(5, 1),
  weight_class integer check (weight_class between 100 and 500 and weight_class % 10 = 0),
  birth_year integer check (birth_year between 1900 and 2100),
  held_count integer not null default 0,
  refreshed_at timestamptz not null default now(),
  primary key (exercise_id, range_key, user_id)
);
create or replace function public.lift_hold_reasons(weight_lb numeric, reps numeric, previous_best_lb numeric,
                                                    body_weight_lb numeric, seconds_since_previous_set numeric,
                                                    body_weight_change_7d_lb numeric)
returns text[] language sql immutable set search_path = '' as $$
  select coalesce(array_agg(reason order by n), '{}') from (values
    (1, 'over_previous_best', previous_best_lb is not null and weight_lb > previous_best_lb + 20),
    (2, 'weight_out_of_range', weight_lb > 1500 or (body_weight_lb > 0 and weight_lb > body_weight_lb * 5)),
    (3, 'reps_out_of_range', reps > 100 or (reps >= 20 and body_weight_lb > 0 and weight_lb >= body_weight_lb * 2)),
    (4, 'too_fast', seconds_since_previous_set is not null and seconds_since_previous_set < greatest(5, reps)),
    (5, 'body_weight_jump', abs(coalesce(body_weight_change_7d_lb, 0)) > 10)
  ) as checks (n, reason, hit)
  where hit
$$;
create table public.lift_reviews (
  id uuid primary key default gen_random_uuid(),
  set_log_id uuid not null unique,
  user_id uuid not null references auth.users (id) on delete cascade,
  exercise_id text not null,
  reasons text[] not null check (cardinality(reasons) > 0),
  status text not null default 'held' check (status in ('held', 'approved', 'rejected')),
  created_at timestamptz not null default now(),
  reviewed_at timestamptz,
  reviewed_by uuid references auth.users (id) on delete set null
);

-- 4080_coach.sql (plus the four per-message columns asked of stream 4)
create table public.coach_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  role text not null check (role in ('user', 'coach')),
  body text not null check (length(body) between 1 and 8000),
  suggested_plan jsonb check (suggested_plan is null or jsonb_typeof(suggested_plan) = 'object'),
  model text,
  tokens_in integer,
  tokens_out integer,
  cost_cents numeric(10, 4),
  created_at timestamptz not null default now()
);
create table public.coach_usage (
  user_id uuid not null references auth.users (id) on delete cascade,
  day date not null,
  messages integer not null default 0 check (messages >= 0),
  tokens_in bigint not null default 0,
  tokens_out bigint not null default 0,
  cost_cents numeric(10, 4) not null default 0,
  primary key (user_id, day)
);
create or replace function public.coach_daily_cap(uid uuid) returns integer
language sql stable security definer set search_path = '' as $$
  select case when private.is_pro(uid) then 30 else 0 end
$$;
create or replace function public.coach_take_message(uid uuid, on_day date) returns integer
language plpgsql security definer set search_path = '' as $$
declare
  cap integer := public.coach_daily_cap(uid);
  used integer;
begin
  if cap <= 0 then
    raise exception 'pro_only';
  end if;
  insert into public.coach_usage as u (user_id, day, messages) values (uid, on_day, 1)
  on conflict (user_id, day) do update set messages = u.messages + 1 where u.messages < cap
  returning u.messages into used;
  if used is null then
    raise exception 'daily_limit';
  end if;
  return cap - used;
end $$;
create or replace function public.coach_record_usage(uid uuid, on_day date, used_in bigint, used_out bigint, cents numeric)
returns void language sql security definer set search_path = '' as $$
  insert into public.coach_usage as u (user_id, day, tokens_in, tokens_out, cost_cents)
  values (uid, on_day, used_in, used_out, cents)
  on conflict (user_id, day) do update
    set tokens_in = u.tokens_in + excluded.tokens_in,
        tokens_out = u.tokens_out + excluded.tokens_out,
        cost_cents = u.cost_cents + excluded.cost_cents
$$;
