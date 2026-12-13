-- Training stream: get_last_session ("Last time"), compare with last time, stats for a range, weight moved per
-- range, totals by period and the records a set beats. Fails by raising an exception.

create function pg_temp.ok(cond boolean, msg text) returns void language plpgsql as $$
begin if cond is not true then raise exception 'FAIL: %', msg; end if; end $$;
-- Two numbers equal to 3 decimals (unit conversion leaves long decimals).
create function pg_temp.near(a numeric, b numeric) returns boolean language sql as $$ select round(a, 3) = round(b, 3) $$;

insert into auth.users (id, email) values ('20020000-0000-0000-0000-00000000000a', 'a2002@test.local');
select test_as('20020000-0000-0000-0000-00000000000a');

-- S0, half a year ago: one heavy single in kg.
insert into public.workout_sessions (id, status, day, started_at, finished_at)
values ('20020000-0000-0000-0000-0000000005a0', 'finished', '2026-06-01', '2026-06-01 17:00Z', '2026-06-01 17:30Z');
-- S1, 1 Nov: two checked sets and one not checked, in lb.
insert into public.workout_sessions (id, status, day, started_at, finished_at)
values ('20020000-0000-0000-0000-0000000005a1', 'finished', '2026-11-01', '2026-11-01 17:00Z', '2026-11-01 17:45Z');
-- S2, 1 Dec: kg, a half set, and a removed set that must not count.
insert into public.workout_sessions (id, status, day, name, started_at, finished_at)
values ('20020000-0000-0000-0000-0000000005a2', 'finished', '2026-12-01', 'Heavy', '2026-12-01 17:00Z', '2026-12-01 18:00Z');
-- S4, 5 Dec: the bench press was removed from this workout, so its sets do not count.
insert into public.workout_sessions (id, status, day, started_at, finished_at)
values ('20020000-0000-0000-0000-0000000005a4', 'finished', '2026-12-05', '2026-12-05 17:00Z', '2026-12-05 17:20Z');
-- S3, today: in progress. P: tomorrow's planned workout (never counts), made this morning. Its created_at is set,
-- not left to now(): a planned workout's set times are checked against when it was made (GYM-151, 9090), so with
-- now() the fixed 8 Dec set time below failed as "before the workout" on every day after 9 Dec.
insert into public.workout_sessions (id, status, day, started_at)
values ('20020000-0000-0000-0000-0000000005a3', 'in_progress', '2026-12-08', '2026-12-08 16:55Z');
insert into public.workout_sessions (id, status, day, created_at)
values ('20020000-0000-0000-0000-0000000005ff', 'planned', '2026-12-09', '2026-12-08 09:00Z');

insert into public.session_exercises (session_id, exercise_id, position) values
  ('20020000-0000-0000-0000-0000000005a0', 'barbell-bench-press', 0),
  ('20020000-0000-0000-0000-0000000005a1', 'barbell-bench-press', 0),
  ('20020000-0000-0000-0000-0000000005a2', 'barbell-bench-press', 0),
  ('20020000-0000-0000-0000-0000000005a2', 'pull-up', 1),
  ('20020000-0000-0000-0000-0000000005a4', 'barbell-bench-press', 0),
  ('20020000-0000-0000-0000-0000000005a3', 'barbell-bench-press', 0),
  ('20020000-0000-0000-0000-0000000005ff', 'barbell-bench-press', 0);

insert into public.set_logs (id, session_id, exercise_id, set_number, weight, unit, reps, done, half, logged_at, deleted_at) values
  ('20020000-0000-0000-0000-00000000a001', '20020000-0000-0000-0000-0000000005a0', 'barbell-bench-press', 1, 200, 'kg', 1, true, false, '2026-06-01 17:10Z', null),
  ('20020000-0000-0000-0000-00000000a101', '20020000-0000-0000-0000-0000000005a1', 'barbell-bench-press', 1, 135, 'lb', 10, true, false, '2026-11-01 17:10Z', null),
  ('20020000-0000-0000-0000-00000000a102', '20020000-0000-0000-0000-0000000005a1', 'barbell-bench-press', 2, 145, 'lb', 8, true, false, '2026-11-01 17:15Z', null),
  ('20020000-0000-0000-0000-00000000a103', '20020000-0000-0000-0000-0000000005a1', 'barbell-bench-press', 3, 155, 'lb', 5, false, false, null, null),
  ('20020000-0000-0000-0000-00000000a201', '20020000-0000-0000-0000-0000000005a2', 'barbell-bench-press', 1, 100, 'kg', 5, true, false, '2026-12-01 17:10Z', null),
  ('20020000-0000-0000-0000-00000000a202', '20020000-0000-0000-0000-0000000005a2', 'barbell-bench-press', 2, 102.5, 'kg', 3, true, true, '2026-12-01 17:15Z', null),
  ('20020000-0000-0000-0000-00000000a203', '20020000-0000-0000-0000-0000000005a2', 'barbell-bench-press', 3, 400, 'kg', 1, true, false, '2026-12-01 17:20Z', '2026-12-01 17:21Z'),
  ('20020000-0000-0000-0000-00000000a204', '20020000-0000-0000-0000-0000000005a2', 'pull-up', 1, 0, 'kg', 8, true, false, '2026-12-01 17:30Z', null),
  ('20020000-0000-0000-0000-00000000a401', '20020000-0000-0000-0000-0000000005a4', 'barbell-bench-press', 1, 300, 'kg', 1, true, false, '2026-12-05 17:10Z', null),
  ('20020000-0000-0000-0000-00000000a301', '20020000-0000-0000-0000-0000000005a3', 'barbell-bench-press', 1, 60, 'kg', 10, true, false, '2026-12-08 17:00Z', null),
  ('20020000-0000-0000-0000-00000000aff1', '20020000-0000-0000-0000-0000000005ff', 'barbell-bench-press', 1, 500, 'kg', 1, true, false, '2026-12-08 17:00Z', null);
update public.session_exercises set deleted_at = now()
  where session_id = '20020000-0000-0000-0000-0000000005a4' and exercise_id = 'barbell-bench-press';

-- Last time: the 1 Dec workout (the removed exercise on 5 Dec, today's workout in progress and the planned one are
-- left out), its two checked sets in order, the removed set left out, kept in kg as typed.
select pg_temp.ok((select count(*) from public.get_last_session('barbell-bench-press', '20020000-0000-0000-0000-0000000005a3')) = 2, 'last session has 2 sets');
select pg_temp.ok((select bool_and(session_id = '20020000-0000-0000-0000-0000000005a2') from public.get_last_session('barbell-bench-press')), 'last session is 1 Dec');
select pg_temp.ok((select weight = 100 and unit = 'kg' and reps = 5 from public.get_last_session('barbell-bench-press') where set_number = 1), 'set 1 as typed');
select pg_temp.ok((select half from public.get_last_session('barbell-bench-press') where set_number = 2), 'set 2 is the half set');
select pg_temp.ok((select count(*) from public.get_last_session('barbell-bench-press', '20020000-0000-0000-0000-0000000005a2')) = 2, 'excluding 1 Dec gives 1 Nov (2 checked sets)');
select pg_temp.ok((select bool_and(session_id = '20020000-0000-0000-0000-0000000005a1') from public.get_last_session('barbell-bench-press', '20020000-0000-0000-0000-0000000005a2')), 'excluding 1 Dec gives 1 Nov');
select pg_temp.ok((select count(*) from public.get_last_session('dumbbell-lateral-raise')) = 0, 'never done gives nothing');
select pg_temp.ok((select reps from public.get_last_session('pull-up')) = 8, 'bodyweight last time');

-- Compare with last time: 1 Dec against 1 Nov, set by set; 1 Nov has nothing before it (the June set is set 1 only).
select pg_temp.ok((select prev_weight = 135 and prev_unit = 'lb' and prev_reps = 10 from public.compare_with_last('20020000-0000-0000-0000-0000000005a2') where exercise_id = 'barbell-bench-press' and set_number = 1), 'set 1 compares with 135 lb x 10');
select pg_temp.ok((select prev_weight = 145 from public.compare_with_last('20020000-0000-0000-0000-0000000005a2') where exercise_id = 'barbell-bench-press' and set_number = 2), 'set 2 compares with 145 lb');
select pg_temp.ok((select prev_session_id is null from public.compare_with_last('20020000-0000-0000-0000-0000000005a2') where exercise_id = 'pull-up'), 'first pull-up has nothing to compare');
select pg_temp.ok((select prev_weight = 200 from public.compare_with_last('20020000-0000-0000-0000-0000000005a1') where set_number = 1), '1 Nov set 1 compares with June');
select pg_temp.ok((select prev_weight is null and prev_session_id is not null from public.compare_with_last('20020000-0000-0000-0000-0000000005a1') where set_number = 2), '1 Nov set 2 has no June set 2');

-- One exercise, last 30 days to 8 Dec: 1 Dec and today (in progress counts), nothing else.
select pg_temp.ok((select count(*) from public.stats_exercise('barbell-bench-press', 30, 'kg', '2026-12-08')) = 2, '30 days: 2 workouts');
select pg_temp.ok((select top_weight = 102.5 and top_reps = 3 and sets = 1.5 and moved = 807.5 from public.stats_exercise('barbell-bench-press', 30, 'kg', '2026-12-08') where day = '2026-12-01'), '1 Dec numbers');
select pg_temp.ok((select pg_temp.near(one_rep_max, 100 * (1 + 5 / 30.0)) from public.stats_exercise('barbell-bench-press', 30, 'kg', '2026-12-08') where day = '2026-12-01'), '1 Dec one-rep max (Epley)');
select pg_temp.ok((select status = 'in_progress' and moved = 600 from public.stats_exercise('barbell-bench-press', 30, 'kg', '2026-12-08') where day = '2026-12-08'), 'today counts while in progress');
select pg_temp.ok((select count(*) from public.stats_exercise('barbell-bench-press', 1, 'kg', '2026-12-08')) = 1, 'today only: 1 workout');
select pg_temp.ok((select count(*) from public.stats_exercise('barbell-bench-press', null, 'kg', '2026-12-08')) = 4, 'all time: 4 workouts');
select pg_temp.ok((select pg_temp.near(top_weight, 145 * 0.45359237) from public.stats_exercise('barbell-bench-press', null, 'kg', '2026-12-08') where day = '2026-11-01'), 'lb converted exactly to kg');
select pg_temp.ok((select top_weight = 145 from public.stats_exercise('barbell-bench-press', null, 'lb', '2026-12-08') where day = '2026-11-01'), 'lb stays lb when asked in lb');
select pg_temp.ok((select count(*) from public.stats_exercise('barbell-bench-press', 30, 'kg', '2026-11-30')) = 1, 'range ends on the day given');

-- Total workout: 7 days to 8 Dec is today only; 30 days adds 1 Dec (60 minutes, pull-ups count as sets).
select pg_temp.ok((select count(*) from public.stats_total(7, 'kg', '2026-12-08')) = 1, 'total 7 days: 1 workout');
select pg_temp.ok((select minutes is null and moved = 600 from public.stats_total(7, 'kg', '2026-12-08')), 'today: no minutes yet, 600 kg moved');
select pg_temp.ok((select minutes = 60 and sets = 2.5 and moved = 807.5 and best_lift = 102.5 and name = 'Heavy' from public.stats_total(30, 'kg', '2026-12-08') where day = '2026-12-01'), '1 Dec totals');
select pg_temp.ok((select count(*) from public.stats_total(null, 'kg', '2026-12-08')) = 4, 'total all time: 4 workouts (5 Dec has no counted sets)');
select pg_temp.ok((select count(*) from public.stats_total_exercises(30, 'kg', '2026-12-08')) = 2, 'bars: bench press and pull-up');
select pg_temp.ok((select sessions = 2 and moved = 1407.5 from public.stats_total_exercises(30, 'kg', '2026-12-08') where exercise_id = 'barbell-bench-press'), 'bench press bar');

-- Weight moved per range: the eleven app ranges plus all time.
select pg_temp.ok((select count(*) from public.weight_moved_by_range('kg', '2026-12-08')) = 12, '12 ranges');
select pg_temp.ok((select moved = 600 from public.weight_moved_by_range('kg', '2026-12-08') where range_key = '1d'), '1d moved');
select pg_temp.ok((select moved = 1407.5 and workouts = 2 from public.weight_moved_by_range('kg', '2026-12-08') where range_key = '30d'), '30d moved');
select pg_temp.ok((select pg_temp.near(moved, 1407.5 + 2510 * 0.45359237) from public.weight_moved_by_range('kg', '2026-12-08') where range_key = '90d'), '90d moved, lb converted');
select pg_temp.ok((select pg_temp.near(moved, 1407.5 + 2510 * 0.45359237 + 200) and workouts = 4 from public.weight_moved_by_range('kg', '2026-12-08') where range_key = 'all'), 'all time moved');

-- By month: June, November, December, with the change in top weight from the month before.
select pg_temp.ok((select count(*) from public.stats_exercise_periods('barbell-bench-press', 'month', 'kg')) = 3, '3 months');
select pg_temp.ok((select top_weight = 102.5 and sessions = 2 and pg_temp.near(change, 102.5 - 145 * 0.45359237) from public.stats_exercise_periods('barbell-bench-press', 'month', 'kg') where period_start = '2026-12-01'), 'December vs November');
select pg_temp.ok((select change is null from public.stats_exercise_periods('barbell-bench-press', 'month', 'kg') where period_start = '2026-06-01'), 'first month has no change');
select pg_temp.ok((select count(*) from public.stats_exercise_periods('barbell-bench-press', 'year', 'kg')) = 1, '1 year');
select pg_temp.ok((select count(*) from public.stats_exercise_periods('barbell-bench-press', 'decade', 'kg')) = 0, 'unknown period gives nothing');

-- Records a set beats (GYM-203).
insert into public.set_logs (id, session_id, exercise_id, set_number, weight, unit, reps, done, logged_at) values
  -- Ties 1 Dec's 102.5 x 3: no record.
  ('20020000-0000-0000-0000-00000000a302', '20020000-0000-0000-0000-0000000005a3', 'barbell-bench-press', 2, 102.5, 'kg', 3, true, '2026-12-08 17:05Z'),
  -- 105 x 3: heaviest in 90 days (June's 200 is older). Nothing earlier at 105 kg, and its one-rep max and set are
  -- smaller than earlier ones (GYM-915 kinds).
  ('20020000-0000-0000-0000-00000000a303', '20020000-0000-0000-0000-0000000005a3', 'barbell-bench-press', 3, 105, 'kg', 3, true, '2026-12-08 17:10Z'),
  -- 210 x 4: beats everything, every kind, both levels.
  ('20020000-0000-0000-0000-00000000a304', '20020000-0000-0000-0000-0000000005a3', 'barbell-bench-press', 4, 210, 'kg', 4, true, '2026-12-08 17:15Z');
select pg_temp.ok((select count(*) from public.set_records('20020000-0000-0000-0000-00000000a301')) = 0, '60 x 10 beats nothing');
select pg_temp.ok((select count(*) from public.set_records('20020000-0000-0000-0000-00000000a302')) = 0, 'a tie is no record');
select pg_temp.ok((select string_agg(scope || ':' || kind, ',') from public.set_records('20020000-0000-0000-0000-00000000a303'))
  = '90_days:heaviest', '105 x 3 records, biggest first');
select pg_temp.ok((select previous_best = 102.5 and value = 105 and unit = 'kg' from public.set_records('20020000-0000-0000-0000-00000000a303') where scope = '90_days' and kind = 'heaviest'), '105 x 3 beats 102.5');
select pg_temp.ok((select string_agg(scope || ':' || kind, ',') from public.set_records('20020000-0000-0000-0000-00000000a304'))
  = 'best_ever:heaviest,best_ever:best_one_rep_max,best_ever:most_volume,90_days:heaviest,90_days:best_one_rep_max,90_days:most_volume',
  '210 x 4: heaviest, one-rep max and biggest set, ever and in 90 days (nothing earlier at 210 kg)');
select pg_temp.ok((select count(*) from public.set_records('20020000-0000-0000-0000-00000000a001')) = 0, 'first ever set is no record');
select pg_temp.ok((select count(*) from public.set_records('20020000-0000-0000-0000-00000000a204')) = 0, 'bodyweight set is no record');
select pg_temp.ok((select count(*) from public.set_records('20020000-0000-0000-0000-00000000a203')) = 0, 'removed set is no record');
-- A set in lb compared with kg sets: 300 lb (136.1 kg) x 1 is lighter than June's 200 kg single and today's 210 kg.
insert into public.set_logs (id, session_id, exercise_id, set_number, weight, unit, reps, done, logged_at)
values ('20020000-0000-0000-0000-00000000a305', '20020000-0000-0000-0000-0000000005a3', 'barbell-bench-press', 5, 300, 'lb', 1, true, '2026-12-08 17:20Z');
select pg_temp.ok((select count(*) from public.set_records('20020000-0000-0000-0000-00000000a305')) = 0, '300 lb after 210 kg beats nothing');
reset role;
