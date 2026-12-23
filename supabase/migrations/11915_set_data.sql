-- Training stream: better set data (GYM-915, openGym idea 11; Ryan approved 2026-12-12).
-- Runs after the 9xxx joins and 10000+ fixes, because it replaces the training_done_sets view of 9020.
--
-- What changes, in plain words:
-- * set_logs.warm_up: a set marked as a warm-up. It is still saved and still shows as done, but it is left out of
--   weight moved, out of every best (top weight, best lift, one-rep max) and records, and out of the 20 lb hold
--   (the worker never holds a warm-up and never counts one as the previous best; see services/crates/worker).
--   Sets and reps still count it: it was lifted.
-- * set_logs.seconds: how long a hold lasted (planks, wall sits, dead hangs), 1 to 3600 seconds. Null for a normal set.
-- * session_exercises.superset_group and saved_workout_exercises.superset_group: exercises of one workout with the
--   same number are done as a superset (the Supersets style, "exercises paired two by two"). Null is not in a
--   superset. A saved workout keeps the numbers, so a saved superset loads back paired.
-- * Up to 20 sets per exercise (was 10): set_logs.set_number 1 to 20, and a saved exercise holds 1 to 20 set rows.
--   A saved set row may also carry "warm_up" (true or false) and "seconds" (1 to 3600).
-- * Records a checked set beats (set_records) now come in the four kinds of the ticket, biggest first:
--   heaviest (heaviest weight), most_reps_at_weight (more reps than ever at exactly this weight),
--   best_one_rep_max (best estimated one-rep max, Epley, as in stats_exercise), most_volume (biggest set,
--   weight times reps). heaviest_for_reps (heaviest weight for these reps) is replaced by most_reps_at_weight.
--   most_reps_at_weight comes back in reps, so its unit column reads 'reps'.
--
-- Row level security does not change: the new columns sit on tables whose rules already say a person reads and
-- writes only their own rows (2010, 2030, 9020), and the table-wide grants to authenticated (2010, 2030) already cover
-- new columns. Friends' "read shared stats" rule (9020) still shows only checked, live, not-held sets.
-- No new function is made here; replaced functions keep their grants (create or replace keeps the ACL).

-- 1. New columns.
alter table public.set_logs
  add column if not exists warm_up boolean not null default false,
  add column if not exists seconds integer check (seconds is null or seconds between 1 and 3600);

comment on column public.set_logs.warm_up is
  'A warm-up set (GYM-915): left out of weight moved, bests, records and the 20 lb hold. Sets and reps still count it.';
comment on column public.set_logs.seconds is 'How long a hold lasted, 1 to 3600 seconds (GYM-915). Null for a normal set.';

alter table public.session_exercises
  add column if not exists superset_group smallint check (superset_group is null or superset_group between 1 and 99);
alter table public.saved_workout_exercises
  add column if not exists superset_group smallint check (superset_group is null or superset_group between 1 and 99);

comment on column public.session_exercises.superset_group is
  'Exercises of one workout with the same number are a superset (GYM-915). Null is not in a superset.';
comment on column public.saved_workout_exercises.superset_group is
  'Exercises of one saved workout with the same number are a superset (GYM-915). Loading keeps them paired.';

-- 2. Up to 20 sets. The inline check of 2010 has Postgres's own name; it is found by its text so a renamed copy
-- on a real project is still replaced, and the new rule always gets the same name.
do $$
declare
  c record;
begin
  for c in
    select con.conname
      from pg_catalog.pg_constraint con
     where con.conrelid = 'public.set_logs'::regclass
       and con.contype = 'c'
       and pg_catalog.pg_get_constraintdef(con.oid) ilike '%set_number%'
  loop
    execute format('alter table public.set_logs drop constraint %I', c.conname);
  end loop;
end $$;
alter table public.set_logs add constraint set_logs_set_number_check check (set_number between 1 and 20);

-- A saved exercise's sets: 1 to 20 rows. Each row {"weight", "reps", "half"?, "drop_set"?, "warm_up"?, "seconds"?}:
-- weight 0 to 9999 and reps 1 to 999 with one decimal, only the last row a half set, warm_up true or false,
-- seconds a whole number 1 to 3600.
create or replace function public.training_valid_saved_sets(sets jsonb) returns boolean
language sql immutable
set search_path = ''
as $$
  select jsonb_typeof(sets) = 'array'
    and jsonb_array_length(sets) between 1 and 20
    and not exists (
      select 1
      from jsonb_array_elements(sets) with ordinality as e(row, n)
      where jsonb_typeof(e.row) <> 'object'
         or jsonb_typeof(e.row -> 'weight') is distinct from 'number'
         or jsonb_typeof(e.row -> 'reps') is distinct from 'number'
         or (e.row -> 'weight')::numeric < 0 or (e.row -> 'weight')::numeric > 9999
         or (e.row -> 'reps')::numeric < 1 or (e.row -> 'reps')::numeric > 999
         or round((e.row -> 'weight')::numeric, 1) <> (e.row -> 'weight')::numeric
         or round((e.row -> 'reps')::numeric, 1) <> (e.row -> 'reps')::numeric
         or (e.row ? 'half' and jsonb_typeof(e.row -> 'half') <> 'boolean')
         or (e.row ? 'drop_set' and jsonb_typeof(e.row -> 'drop_set') <> 'boolean')
         or (e.row ? 'warm_up' and jsonb_typeof(e.row -> 'warm_up') <> 'boolean')
         or (e.row ? 'seconds' and jsonb_typeof(e.row -> 'seconds') <> 'null' and (
               jsonb_typeof(e.row -> 'seconds') <> 'number'
               or (e.row -> 'seconds')::numeric <> trunc((e.row -> 'seconds')::numeric)
               or (e.row -> 'seconds')::numeric < 1 or (e.row -> 'seconds')::numeric > 3600))
         or (coalesce((e.row ->> 'half')::boolean, false) and e.n <> jsonb_array_length(sets))
    )
$$;

-- 3. The checked sets that count, now with warm_up and seconds (added at the end; everything else as in 9020).
create or replace view public.training_done_sets with (security_invoker = true) as
select l.id, l.user_id, l.session_id, l.exercise_id, l.set_number, l.weight, l.unit, l.reps, l.half, l.drop_set,
       l.logged_at, l.held_for_review, l.logged_on_pro,
       public.training_convert(l.weight, l.unit, 'kg') as weight_kg,
       s.day, s.status, s.started_at, s.finished_at,
       l.warm_up, l.seconds
from public.set_logs l
join public.workout_sessions s on s.id = l.session_id
join public.session_exercises e on e.session_id = l.session_id and e.exercise_id = l.exercise_id
where l.done
  and l.deleted_at is null
  and s.deleted_at is null
  and e.deleted_at is null
  and s.status in ('in_progress', 'finished', 'stopped')
  and l.user_id = (select auth.uid());

comment on view public.training_done_sets is
  'The caller''s own checked sets that count for stats and Last time, with warm_up and seconds (GYM-915).';

-- 4. Stats: warm-ups are left out of weight moved and of every best; sets, reps and sessions still count them.
-- Same arguments and columns as 2040, so the app's calls do not change.
create or replace function public.stats_exercise(p_exercise_id text, p_days integer, p_unit text, p_today date default current_date)
returns table (session_id uuid, day date, status text, top_weight numeric, top_reps numeric, sets numeric,
               reps numeric, moved numeric, one_rep_max numeric)
language sql stable
security invoker
set search_path = ''
as $$
  select d.session_id, d.day, min(d.status),
         (array_agg(public.training_convert(d.weight, d.unit, p_unit) order by d.weight_kg desc, d.reps desc)
            filter (where not d.warm_up))[1],
         (array_agg(d.reps order by d.weight_kg desc, d.reps desc) filter (where not d.warm_up))[1],
         sum(case when d.half then 0.5 else 1 end),
         sum(d.reps),
         coalesce(sum(public.training_convert(d.weight, d.unit, p_unit) * d.reps) filter (where not d.warm_up), 0),
         max(public.training_convert(d.weight, d.unit, p_unit) * (1 + d.reps / 30.0)) filter (where not d.warm_up)
  from public.training_done_sets d
  where d.user_id = (select auth.uid())
    and d.exercise_id = p_exercise_id
    and d.day <= p_today
    and (p_days is null or d.day > p_today - p_days)
  group by d.session_id, d.day
  order by d.day, d.session_id
$$;

create or replace function public.stats_total(p_days integer, p_unit text, p_today date default current_date)
returns table (session_id uuid, day date, status text, name text, groups text[], minutes numeric, sets numeric,
               reps numeric, moved numeric, best_lift numeric)
language sql stable
security invoker
set search_path = ''
as $$
  select s.id, s.day, s.status, s.name, s.groups,
         case when s.finished_at is not null and s.started_at is not null
              then round(extract(epoch from (s.finished_at - s.started_at)) / 60.0, 1) end,
         sum(case when d.half then 0.5 else 1 end),
         sum(d.reps),
         coalesce(sum(public.training_convert(d.weight, d.unit, p_unit) * d.reps) filter (where not d.warm_up), 0),
         max(public.training_convert(d.weight, d.unit, p_unit)) filter (where not d.warm_up)
  from public.workout_sessions s
  join public.training_done_sets d on d.session_id = s.id
  where s.user_id = (select auth.uid())
    and s.day <= p_today
    and (p_days is null or s.day > p_today - p_days)
  group by s.id
  order by s.day, s.id
$$;

create or replace function public.stats_total_exercises(p_days integer, p_unit text, p_today date default current_date)
returns table (exercise_id text, sessions bigint, sets numeric, reps numeric, moved numeric, top_weight numeric)
language sql stable
security invoker
set search_path = ''
as $$
  select d.exercise_id, count(distinct d.session_id),
         sum(case when d.half then 0.5 else 1 end),
         sum(d.reps),
         coalesce(sum(public.training_convert(d.weight, d.unit, p_unit) * d.reps) filter (where not d.warm_up), 0),
         max(public.training_convert(d.weight, d.unit, p_unit)) filter (where not d.warm_up)
  from public.training_done_sets d
  where d.user_id = (select auth.uid())
    and d.day <= p_today
    and (p_days is null or d.day > p_today - p_days)
  group by d.exercise_id
  order by d.exercise_id
$$;

create or replace function public.stats_exercise_periods(p_exercise_id text, p_period text, p_unit text)
returns table (period_start date, top_weight numeric, sessions bigint, sets numeric, moved numeric, change numeric)
language sql stable
security invoker
set search_path = ''
as $$
  with periods as (
    select date_trunc(p_period, d.day::timestamp)::date as period_start,
           max(public.training_convert(d.weight, d.unit, p_unit)) filter (where not d.warm_up) as top_weight,
           count(distinct d.session_id) as sessions,
           sum(case when d.half then 0.5 else 1 end) as sets,
           coalesce(sum(public.training_convert(d.weight, d.unit, p_unit) * d.reps) filter (where not d.warm_up), 0) as moved
    from public.training_done_sets d
    where d.user_id = (select auth.uid())
      and d.exercise_id = p_exercise_id
      and p_period in ('week', 'month', 'quarter', 'year')
    group by 1
  )
  select p.period_start, p.top_weight, p.sessions, p.sets, p.moved,
         p.top_weight - lag(p.top_weight) over (order by p.period_start)
  from periods p
  order by p.period_start
$$;

create or replace function public.weight_moved_by_range(p_unit text, p_today date default current_date)
returns table (range_key text, days integer, workouts bigint, sets numeric, moved numeric)
language sql stable
security invoker
set search_path = ''
as $$
  with ranges(range_key, days, ord) as (
    values ('1d', 1, 1), ('7d', 7, 2), ('30d', 30, 3), ('90d', 90, 4), ('180d', 180, 5), ('275d', 275, 6),
           ('1y', 365, 7), ('2y', 730, 8), ('3y', 1095, 9), ('4y', 1460, 10), ('5y', 1825, 11), ('all', null, 12)
  )
  select r.range_key, r.days,
         count(distinct d.session_id),
         coalesce(sum(case when d.half then 0.5 else 1 end), 0),
         coalesce(sum(public.training_convert(d.weight, d.unit, p_unit) * d.reps) filter (where not d.warm_up), 0)
  from ranges r
  left join public.training_done_sets d
    on d.user_id = (select auth.uid())
   and d.day <= p_today
   and (r.days is null or d.day > p_today - r.days)
  group by r.range_key, r.days, r.ord
  order by r.ord
$$;

-- 5. Records a checked set beats (GYM-203, GYM-915): four kinds at two levels (best ever, best in the 90 days
-- before the set), against the caller's own earlier checked sets of the same exercise (held lifts included: own
-- records still celebrate). A warm-up set never is a record and never counts as an earlier best. A tie is not a
-- record, a bodyweight set (weight 0) never is, and a kind with nothing earlier to beat is not one (a first ever
-- set, or the first time at a weight for most_reps_at_weight). "At this weight" means the same weight to 0.01 kg.
-- Biggest first: best ever, then 90 days; within a level heaviest, most reps at the weight, one-rep max, biggest set.
create or replace function public.set_records(p_set_id uuid)
returns table (kind text, scope text, value numeric, previous_best numeric, unit text)
language sql stable
security invoker
set search_path = ''
as $$
  with this as (
    select d.* from public.training_done_sets d
    where d.id = p_set_id and d.user_id = (select auth.uid()) and d.weight > 0 and not d.warm_up
  ),
  earlier as (
    select d.weight_kg, d.reps, d.logged_at
    from public.training_done_sets d, this
    where d.user_id = this.user_id
      and d.exercise_id = this.exercise_id
      and d.id <> this.id
      and d.logged_at < this.logged_at
      and not d.warm_up
  ),
  scopes(scope, ord, since) as (
    select 'best_ever', 1, '-infinity'::timestamptz from this
    union all
    select '90_days', 2, this.logged_at - interval '90 days' from this
  ),
  bests as (
    select sc.scope, sc.ord,
           (select max(e.weight_kg) from earlier e where e.logged_at >= sc.since) as heaviest,
           (select max(e.reps) from earlier e, this
             where e.logged_at >= sc.since and round(e.weight_kg, 2) = round(this.weight_kg, 2)) as most_reps,
           (select max(e.weight_kg * (1 + e.reps / 30.0)) from earlier e where e.logged_at >= sc.since) as one_rep_max,
           (select max(e.weight_kg * e.reps) from earlier e where e.logged_at >= sc.since) as most_volume
    from scopes sc
  ),
  candidates as (
    select b.scope, b.ord, k.kind, k.kord, k.is_weight, k.value, k.prev
    from bests b, this,
    lateral (values
      ('heaviest', 1, true, this.weight_kg, b.heaviest),
      ('most_reps_at_weight', 2, false, this.reps, b.most_reps),
      ('best_one_rep_max', 3, true, this.weight_kg * (1 + this.reps / 30.0), b.one_rep_max),
      ('most_volume', 4, true, this.weight_kg * this.reps, b.most_volume)
    ) as k(kind, kord, is_weight, value, prev)
  )
  select c.kind, c.scope,
         case when c.is_weight then public.training_convert(c.value, 'kg', this.unit) else c.value end,
         case when c.is_weight then public.training_convert(c.prev, 'kg', this.unit) else c.prev end,
         case when c.is_weight then this.unit else 'reps' end
  from candidates c, this
  where c.prev is not null and c.value > c.prev
  order by c.ord, c.kord
$$;
