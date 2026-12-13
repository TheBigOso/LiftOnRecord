-- GYM-915: warm-up sets, hold seconds, supersets saved, up to 20 sets, and the four record kinds.
-- Done when (issue #915): a warm-up set never changes a record; a saved superset reloads paired; the migration
-- passes row level security tests. Fails by raising an exception.

create function pg_temp.ok(cond boolean, msg text) returns void language plpgsql as $$
begin if cond is not true then raise exception 'FAIL: %', msg; end if; end $$;
create function pg_temp.near(a numeric, b numeric) returns boolean language sql as $$ select round(a, 3) = round(b, 3) $$;
create function pg_temp.touched(stmt text) returns bigint language plpgsql as $$
declare n bigint; begin execute stmt; get diagnostics n = row_count; return n; end $$;
create function pg_temp.fails(stmt text, msg text) returns text language plpgsql as $$
begin
  begin execute stmt; exception when others then return sqlstate; end;
  raise exception 'FAIL (should have been refused): %', msg;
end $$;

insert into auth.users (id, email) values
  ('11915000-0000-0000-0000-00000000000a', 'a11915@test.local'),
  ('11915000-0000-0000-0000-00000000000b', 'b11915@test.local');

-- The new columns exist with the grants of their tables.
select pg_temp.ok(has_column_privilege('authenticated', 'public.set_logs', 'warm_up', 'INSERT, UPDATE'), 'authenticated writes warm_up');
select pg_temp.ok(has_column_privilege('authenticated', 'public.set_logs', 'seconds', 'INSERT, UPDATE'), 'authenticated writes seconds');
select pg_temp.ok(has_column_privilege('authenticated', 'public.session_exercises', 'superset_group', 'INSERT, UPDATE'), 'authenticated writes session superset_group');
select pg_temp.ok(has_column_privilege('authenticated', 'public.saved_workout_exercises', 'superset_group', 'INSERT, UPDATE'), 'authenticated writes saved superset_group');
select pg_temp.ok(not has_column_privilege('anon', 'public.set_logs', 'warm_up', 'SELECT'), 'anon never reads warm_up');
select pg_temp.ok(not has_column_privilege('anon', 'public.saved_workout_exercises', 'superset_group', 'SELECT'), 'anon never reads saved superset_group');
select pg_temp.ok((select relrowsecurity from pg_class where oid = 'public.set_logs'::regclass), 'set_logs keeps row level security');
select pg_temp.ok((select relrowsecurity from pg_class where oid = 'public.session_exercises'::regclass), 'session_exercises keeps row level security');
select pg_temp.ok((select relrowsecurity from pg_class where oid = 'public.saved_workout_exercises'::regclass), 'saved_workout_exercises keeps row level security');

select test_as('11915000-0000-0000-0000-00000000000a');

-- S1 (1 Nov): a 315 lb warm-up single (heavier than anything real), then real sets. S2 (1 Dec): the sets to judge.
insert into public.workout_sessions (id, status, day, started_at, finished_at) values
  ('11915000-0000-0000-0000-0000000005a1', 'finished', '2026-11-01', '2026-11-01 17:00Z', '2026-11-01 18:00Z'),
  ('11915000-0000-0000-0000-0000000005a2', 'finished', '2026-12-01', '2026-12-01 17:00Z', '2026-12-01 18:00Z');
insert into public.session_exercises (session_id, exercise_id, position, superset_group) values
  ('11915000-0000-0000-0000-0000000005a1', 'barbell-bench-press', 0, 1),
  ('11915000-0000-0000-0000-0000000005a1', 'pull-up', 1, 1),
  ('11915000-0000-0000-0000-0000000005a1', 'barbell-deadlift', 2, null),
  ('11915000-0000-0000-0000-0000000005a2', 'barbell-bench-press', 0, null),
  ('11915000-0000-0000-0000-0000000005a2', 'pull-up', 1, null);
insert into public.set_logs (id, session_id, exercise_id, set_number, weight, unit, reps, done, logged_at, warm_up, seconds) values
  ('11915000-0000-0000-0000-00000000a101', '11915000-0000-0000-0000-0000000005a1', 'barbell-bench-press', 1, 315, 'lb', 5, true, '2026-11-01 17:05Z', true, null),
  ('11915000-0000-0000-0000-00000000a102', '11915000-0000-0000-0000-0000000005a1', 'barbell-bench-press', 2, 135, 'lb', 8, true, '2026-11-01 17:10Z', false, null),
  ('11915000-0000-0000-0000-00000000a103', '11915000-0000-0000-0000-0000000005a1', 'barbell-bench-press', 3, 200, 'lb', 1, true, '2026-11-01 17:15Z', false, null),
  -- A dead hang: a hold of 45 seconds.
  ('11915000-0000-0000-0000-00000000a104', '11915000-0000-0000-0000-0000000005a1', 'pull-up', 1, 0, 'lb', 1, true, '2026-11-01 17:20Z', false, 45),
  -- Set 20 is allowed now (up to 20 sets).
  ('11915000-0000-0000-0000-00000000a120', '11915000-0000-0000-0000-0000000005a1', 'barbell-deadlift', 20, 225, 'lb', 5, true, '2026-11-01 17:30Z', false, null);

-- Value rules: set 21, a hold of 0 or more than an hour, and superset numbers outside 1 to 99 are refused.
select pg_temp.ok(pg_temp.fails($$insert into public.set_logs (id, session_id, exercise_id, set_number, weight, unit, reps) values (gen_random_uuid(), '11915000-0000-0000-0000-0000000005a1', 'barbell-deadlift', 21, 100, 'lb', 5)$$, 'set 21') = '23514', 'set 21 refused');
select pg_temp.fails($$insert into public.set_logs (id, session_id, exercise_id, set_number, weight, unit, reps) values (gen_random_uuid(), '11915000-0000-0000-0000-0000000005a1', 'barbell-deadlift', 0, 100, 'lb', 5)$$, 'set 0');
select pg_temp.fails($$insert into public.set_logs (id, session_id, exercise_id, set_number, weight, unit, reps, seconds) values (gen_random_uuid(), '11915000-0000-0000-0000-0000000005a1', 'pull-up', 2, 0, 'lb', 1, 0)$$, 'hold of 0 seconds');
select pg_temp.fails($$insert into public.set_logs (id, session_id, exercise_id, set_number, weight, unit, reps, seconds) values (gen_random_uuid(), '11915000-0000-0000-0000-0000000005a1', 'pull-up', 2, 0, 'lb', 1, 3601)$$, 'hold over an hour');
select pg_temp.fails($$update public.session_exercises set superset_group = 0 where session_id = '11915000-0000-0000-0000-0000000005a1' and exercise_id = 'pull-up'$$, 'superset 0');
select pg_temp.fails($$update public.session_exercises set superset_group = 100 where session_id = '11915000-0000-0000-0000-0000000005a1' and exercise_id = 'pull-up'$$, 'superset 100');
select pg_temp.ok((select seconds = 45 from public.training_done_sets where id = '11915000-0000-0000-0000-00000000a104'), 'the view carries seconds');
select pg_temp.ok((select warm_up from public.training_done_sets where id = '11915000-0000-0000-0000-00000000a101'), 'the view carries warm_up');

-- The session's superset reads back paired: bench press and pull-up share group 1, the deadlift is on its own.
select pg_temp.ok((select array_agg(exercise_id order by position) from public.session_exercises
                    where session_id = '11915000-0000-0000-0000-0000000005a1' and superset_group = 1) = '{barbell-bench-press,pull-up}',
                  'session superset paired');

-- S2 sets: 225 x 3 (heavier than every real set; the 315 warm-up does not count), 135 x 10 (more reps at 135 than
-- 1 Nov's 8), 180 x 8 (best one-rep max 228 > 200 x 1's 206.7, but not the heaviest), and a 405 warm-up.
insert into public.set_logs (id, session_id, exercise_id, set_number, weight, unit, reps, done, logged_at, warm_up) values
  ('11915000-0000-0000-0000-00000000a201', '11915000-0000-0000-0000-0000000005a2', 'barbell-bench-press', 1, 405, 'lb', 3, true, '2026-12-01 17:05Z', true),
  ('11915000-0000-0000-0000-00000000a202', '11915000-0000-0000-0000-0000000005a2', 'barbell-bench-press', 2, 225, 'lb', 3, true, '2026-12-01 17:10Z', false),
  ('11915000-0000-0000-0000-00000000a203', '11915000-0000-0000-0000-0000000005a2', 'barbell-bench-press', 3, 135, 'lb', 10, true, '2026-12-01 17:15Z', false),
  ('11915000-0000-0000-0000-00000000a204', '11915000-0000-0000-0000-0000000005a2', 'barbell-bench-press', 4, 180, 'lb', 8, true, '2026-12-01 17:20Z', false);

-- A warm-up set never changes a record: it is never a record itself, and it never counts as an earlier best.
select pg_temp.ok((select count(*) from public.set_records('11915000-0000-0000-0000-00000000a201')) = 0, 'a 405 warm-up beats nothing');
select pg_temp.ok((select count(*) from public.set_records('11915000-0000-0000-0000-00000000a101')) = 0, 'a warm-up is never a record');
select pg_temp.ok((select value = 225 and previous_best = 200 and unit = 'lb' from public.set_records('11915000-0000-0000-0000-00000000a202')
                    where scope = 'best_ever' and kind = 'heaviest'), '225 beats 200, not the 315 or 405 warm-ups');
select pg_temp.ok((select string_agg(scope || ':' || kind, ',') from public.set_records('11915000-0000-0000-0000-00000000a202'))
                  = 'best_ever:heaviest,best_ever:best_one_rep_max,90_days:heaviest,90_days:best_one_rep_max',
                  '225 x 3: heaviest and one-rep max at both levels (135 x 8 is still the biggest set)');
-- Turning the 1 Nov warm-up into a real set does change the record: 315 is then the best to beat.
reset role;
update public.set_logs set warm_up = false where id = '11915000-0000-0000-0000-00000000a101';
select test_as('11915000-0000-0000-0000-00000000000a');
select pg_temp.ok((select count(*) from public.set_records('11915000-0000-0000-0000-00000000a202') where kind = 'heaviest') = 0, 'with 315 real, 225 is no heaviest record');
reset role;
update public.set_logs set warm_up = true where id = '11915000-0000-0000-0000-00000000a101';
select test_as('11915000-0000-0000-0000-00000000000a');

-- Most reps at a weight: 135 x 10 after 135 x 8, in reps.
select pg_temp.ok((select value = 10 and previous_best = 8 and unit = 'reps' from public.set_records('11915000-0000-0000-0000-00000000a203')
                    where scope = 'best_ever' and kind = 'most_reps_at_weight'), '135 x 10 beats 8 reps at 135');
select pg_temp.ok((select count(*) from public.set_records('11915000-0000-0000-0000-00000000a203') where kind = 'heaviest') = 0, '135 x 10 is not the heaviest');
-- Best estimated one-rep max: 180 x 8 (228 lb) after 225 x 3 (247.5 lb) is not one; it beats nothing at 180 either.
select pg_temp.ok((select count(*) from public.set_records('11915000-0000-0000-0000-00000000a204') where kind = 'best_one_rep_max') = 0, '180 x 8 below 225 x 3 one-rep max');
-- Without the 225 x 3 set (removed), 180 x 8 is the best one-rep max (228 > 206.7) but not the heaviest.
update public.set_logs set deleted_at = now() where id = '11915000-0000-0000-0000-00000000a202';
select pg_temp.ok((select pg_temp.near(value, 180 * (1 + 8 / 30.0)) and pg_temp.near(previous_best, 200 * (1 + 1 / 30.0))
                     from public.set_records('11915000-0000-0000-0000-00000000a204') where scope = 'best_ever' and kind = 'best_one_rep_max'),
                  '180 x 8 is the best one-rep max');
select pg_temp.ok((select count(*) from public.set_records('11915000-0000-0000-0000-00000000a204') where kind = 'heaviest') = 0, '180 is not the heaviest');
update public.set_logs set deleted_at = null where id = '11915000-0000-0000-0000-00000000a202';

-- Weight moved and bests leave warm-ups out; sets and reps still count them.
-- 1 Nov bench: real sets 135 x 8 + 200 x 1 = 1280 lb moved, top 200; 3 sets, 14 reps.
select pg_temp.ok((select moved = 1280 and top_weight = 200 and top_reps = 1 and sets = 3 and reps = 14
                     from public.stats_exercise('barbell-bench-press', null, 'lb', '2026-12-10') where day = '2026-11-01'),
                  '1 Nov bench: warm-up left out of moved and top weight');
select pg_temp.ok((select pg_temp.near(one_rep_max, 200 * (1 + 1 / 30.0))
                     from public.stats_exercise('barbell-bench-press', null, 'lb', '2026-12-10') where day = '2026-11-01'),
                  '1 Nov one-rep max leaves the warm-up out');
-- 1 Dec: 225 x 3 + 135 x 10 + 180 x 8 = 675 + 1350 + 1440 = 3465 lb.
select pg_temp.ok((select moved = 3465 and best_lift = 225 and sets = 4
                     from public.stats_total(null, 'lb', '2026-12-10') where day = '2026-12-01'), '1 Dec total: warm-up left out');
select pg_temp.ok((select moved = 1280 + 3465 and top_weight = 225
                     from public.stats_total_exercises(null, 'lb', '2026-12-10') where exercise_id = 'barbell-bench-press'), 'bench over all time');
select pg_temp.ok((select top_weight = 225 and moved = 3465 and pg_temp.near(change, 25)
                     from public.stats_exercise_periods('barbell-bench-press', 'month', 'lb') where period_start = '2026-12-01'),
                  'December vs November, warm-ups left out');
-- All time: bench 4745 + deadlift 225 x 5 = 1125; pull-up is bodyweight.
select pg_temp.ok((select moved = 4745 + 1125 from public.weight_moved_by_range('lb', '2026-12-10') where range_key = 'all'), 'weight moved by range leaves warm-ups out');

-- A saved workout keeps the superset: bench press and pull-up as group 1, rows of up to 20 sets with warm-ups and holds.
insert into public.saved_workouts (id, name, groups, saved_on, unit)
values ('11915000-0000-0000-0000-00000000aaa1', 'Paired', '{Chest,Back}', '2026-12-01', 'lb');
insert into public.saved_workout_exercises (saved_workout_id, exercise_id, position, superset_group, sets) values
  ('11915000-0000-0000-0000-00000000aaa1', 'barbell-bench-press', 0, 1,
   '[{"weight": 95, "reps": 10, "warm_up": true}, {"weight": 155, "reps": 8, "warm_up": false}]'),
  ('11915000-0000-0000-0000-00000000aaa1', 'pull-up', 1, 1, '[{"weight": 0, "reps": 1, "seconds": 45}, {"weight": 0, "reps": 8, "seconds": null}]'),
  ('11915000-0000-0000-0000-00000000aaa1', 'barbell-deadlift', 2, null,
   (select jsonb_agg(jsonb_build_object('weight', 225, 'reps', 5)) from generate_series(1, 20)));
select pg_temp.ok((select array_agg(exercise_id order by position) from public.saved_workout_exercises
                    where saved_workout_id = '11915000-0000-0000-0000-00000000aaa1' and superset_group = 1 and deleted_at is null)
                  = '{barbell-bench-press,pull-up}', 'a saved superset reloads paired');
select pg_temp.ok((select superset_group is null and jsonb_array_length(sets) = 20 from public.saved_workout_exercises
                    where saved_workout_id = '11915000-0000-0000-0000-00000000aaa1' and exercise_id = 'barbell-deadlift'),
                  '20 saved sets, deadlift on its own');
select pg_temp.ok((select (sets -> 0 ->> 'warm_up')::boolean from public.saved_workout_exercises
                    where saved_workout_id = '11915000-0000-0000-0000-00000000aaa1' and exercise_id = 'barbell-bench-press'), 'saved warm-up kept');
select pg_temp.fails($$insert into public.saved_workout_exercises (saved_workout_id, exercise_id, position, sets)
  values ('11915000-0000-0000-0000-00000000aaa1', 'dumbbell-lateral-raise', 3, (select jsonb_agg(jsonb_build_object('weight', 0, 'reps', 5)) from generate_series(1, 21)))$$, '21 saved sets');
select pg_temp.fails($$insert into public.saved_workout_exercises (saved_workout_id, exercise_id, position, sets)
  values ('11915000-0000-0000-0000-00000000aaa1', 'dumbbell-lateral-raise', 3, '[{"weight": 10, "reps": 5, "warm_up": "yes"}]')$$, 'warm_up not true or false');
select pg_temp.fails($$insert into public.saved_workout_exercises (saved_workout_id, exercise_id, position, sets)
  values ('11915000-0000-0000-0000-00000000aaa1', 'dumbbell-lateral-raise', 3, '[{"weight": 0, "reps": 1, "seconds": 1.5}]')$$, 'seconds with a decimal');
select pg_temp.fails($$insert into public.saved_workout_exercises (saved_workout_id, exercise_id, position, sets)
  values ('11915000-0000-0000-0000-00000000aaa1', 'dumbbell-lateral-raise', 3, '[{"weight": 0, "reps": 1, "seconds": 0}]')$$, 'seconds 0');
select pg_temp.fails($$insert into public.saved_workout_exercises (saved_workout_id, exercise_id, position, superset_group, sets)
  values ('11915000-0000-0000-0000-00000000aaa1', 'dumbbell-lateral-raise', 3, 100, '[{"weight": 10, "reps": 5}]')$$, 'saved superset 100');

-- Row level security: B sees none of A's sets, picks or saved exercises, cannot pair or mark A's rows, and cannot
-- add sets to A's workout. (With Stats sharing off, which is the default, no friend rule opens anything either.)
select test_as('11915000-0000-0000-0000-00000000000b');
select pg_temp.ok((select count(*) from public.set_logs where session_id in ('11915000-0000-0000-0000-0000000005a1', '11915000-0000-0000-0000-0000000005a2')) = 0, 'B reads none of A''s sets');
select pg_temp.ok((select count(*) from public.session_exercises where session_id = '11915000-0000-0000-0000-0000000005a1') = 0, 'B reads none of A''s picks');
select pg_temp.ok((select count(*) from public.saved_workout_exercises where saved_workout_id = '11915000-0000-0000-0000-00000000aaa1') = 0, 'B reads none of A''s saved exercises');
select pg_temp.ok((select count(*) from public.training_done_sets where id = '11915000-0000-0000-0000-00000000a101') = 0, 'B''s view has none of A''s sets');
select pg_temp.ok((select count(*) from public.set_records('11915000-0000-0000-0000-00000000a202')) = 0, 'B gets no records from A''s set');
select pg_temp.ok(pg_temp.touched($$update public.session_exercises set superset_group = 7 where session_id = '11915000-0000-0000-0000-0000000005a1'$$) = 0, 'B cannot pair A''s exercises');
select pg_temp.ok(pg_temp.touched($$update public.saved_workout_exercises set superset_group = 7 where saved_workout_id = '11915000-0000-0000-0000-00000000aaa1'$$) = 0, 'B cannot pair A''s saved exercises');
select pg_temp.ok(pg_temp.touched($$update public.set_logs set warm_up = false where id = '11915000-0000-0000-0000-00000000a201'$$) = 0, 'B cannot unmark A''s warm-up');
select pg_temp.fails($$insert into public.set_logs (id, user_id, session_id, exercise_id, set_number, weight, unit, reps, warm_up)
  values (gen_random_uuid(), '11915000-0000-0000-0000-00000000000a', '11915000-0000-0000-0000-0000000005a2', 'barbell-bench-press', 9, 100, 'lb', 5, true)$$, 'B adds a set as A');
select pg_temp.fails($$insert into public.set_logs (id, session_id, exercise_id, set_number, weight, unit, reps, warm_up)
  values (gen_random_uuid(), '11915000-0000-0000-0000-0000000005a2', 'barbell-bench-press', 9, 100, 'lb', 5, true)$$, 'B adds a set to A''s workout');
reset role;
select pg_temp.ok((select superset_group = 1 from public.session_exercises where session_id = '11915000-0000-0000-0000-0000000005a1' and exercise_id = 'pull-up'), 'A''s pairing unchanged');
select pg_temp.ok((select warm_up from public.set_logs where id = '11915000-0000-0000-0000-00000000a201'), 'A''s warm-up unchanged');

-- Signed out: nothing.
set local role anon;
select pg_temp.fails($$select count(*) from public.set_logs$$, 'anon reads set_logs');
select pg_temp.fails($$select count(*) from public.saved_workout_exercises$$, 'anon reads saved exercises');
reset role;
