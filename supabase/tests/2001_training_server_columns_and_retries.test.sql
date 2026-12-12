-- Training stream: the app can never write logged_on_pro or held_for_review (only the server can), and sending the
-- same write again (a retry) never makes a second row. Fails by raising an exception.

create function pg_temp.ok(cond boolean, msg text) returns void language plpgsql as $$
begin if cond is not true then raise exception 'FAIL: %', msg; end if; end $$;
create function pg_temp.touched(stmt text) returns bigint language plpgsql as $$
declare n bigint; begin execute stmt; get diagnostics n = row_count; return n; end $$;
create function pg_temp.fails(stmt text, msg text) returns text language plpgsql as $$
begin
  begin execute stmt; exception when others then return sqlstate; end;
  raise exception 'FAIL (should have been refused): %', msg;
end $$;

insert into auth.users (id, email) values
  ('20010000-0000-0000-0000-00000000000a', 'a2001@test.local'),
  ('20010000-0000-0000-0000-00000000000b', 'b2001@test.local');

select test_as('20010000-0000-0000-0000-00000000000a');
insert into public.workout_sessions (id, status, day, started_at)
values ('20010000-0000-0000-0000-0000000005a1', 'in_progress', '2026-12-08', now());
insert into public.session_exercises (session_id, exercise_id, position)
values ('20010000-0000-0000-0000-0000000005a1', 'barbell-deadlift', 0);
insert into public.set_logs (id, session_id, exercise_id, set_number, weight, unit, reps)
values ('20010000-0000-0000-0000-00000000a001', '20010000-0000-0000-0000-0000000005a1', 'barbell-deadlift', 1, 245, 'lb', 5);

-- logged_on_pro and held_for_review: refused on insert and on update, for sets and for sessions.
select pg_temp.ok(pg_temp.fails($$insert into public.set_logs (id, session_id, exercise_id, set_number, weight, unit, reps, logged_on_pro)
  values ('20010000-0000-0000-0000-00000000a0f1', '20010000-0000-0000-0000-0000000005a1', 'barbell-deadlift', 2, 245, 'lb', 5, true)$$,
  'app inserts logged_on_pro') = '42501', 'insert logged_on_pro refused as not allowed');
select pg_temp.ok(pg_temp.fails($$insert into public.set_logs (id, session_id, exercise_id, set_number, weight, unit, reps, logged_on_pro)
  values ('20010000-0000-0000-0000-00000000a0f2', '20010000-0000-0000-0000-0000000005a1', 'barbell-deadlift', 2, 245, 'lb', 5, false)$$,
  'app inserts logged_on_pro false') = '42501', 'insert logged_on_pro false refused too');
select pg_temp.fails($$update public.set_logs set logged_on_pro = true where id = '20010000-0000-0000-0000-00000000a001'$$, 'app updates logged_on_pro');
select pg_temp.fails($$insert into public.set_logs (id, session_id, exercise_id, set_number, weight, unit, reps, held_for_review)
  values ('20010000-0000-0000-0000-00000000a0f3', '20010000-0000-0000-0000-0000000005a1', 'barbell-deadlift', 2, 245, 'lb', 5, true)$$, 'app inserts held_for_review');
select pg_temp.fails($$update public.set_logs set held_for_review = true where id = '20010000-0000-0000-0000-00000000a001'$$, 'app updates held_for_review');
select pg_temp.fails($$update public.workout_sessions set logged_on_pro = true where id = '20010000-0000-0000-0000-0000000005a1'$$, 'app updates session logged_on_pro');
select pg_temp.fails($$insert into public.workout_sessions (day, logged_on_pro) values ('2026-12-07', true)$$, 'app inserts session logged_on_pro');
-- An upsert that tries to sneak it in through ON CONFLICT is refused too.
select pg_temp.fails($$insert into public.set_logs (id, session_id, exercise_id, set_number, weight, unit, reps)
  values ('20010000-0000-0000-0000-00000000a001', '20010000-0000-0000-0000-0000000005a1', 'barbell-deadlift', 1, 245, 'lb', 5)
  on conflict (id) do update set logged_on_pro = true$$, 'app upserts logged_on_pro');
-- Ordinary changes still work.
select pg_temp.ok(pg_temp.touched($$update public.set_logs set done = true where id = '20010000-0000-0000-0000-00000000a001'$$) = 1, 'app checks a set off');
select pg_temp.ok((select logged_at is not null from public.set_logs where id = '20010000-0000-0000-0000-00000000a001'), 'logged_at filled when checked off without one');
reset role;

-- The server (service_role) stamps it.
set local role service_role;
update public.set_logs set logged_on_pro = true, held_for_review = true where id = '20010000-0000-0000-0000-00000000a001';
update public.workout_sessions set logged_on_pro = true where id = '20010000-0000-0000-0000-0000000005a1';
reset role;
select pg_temp.ok((select logged_on_pro and held_for_review from public.set_logs where id = '20010000-0000-0000-0000-00000000a001'), 'server stamped the set');

-- After stamping, the app can still change its own columns, and the stamp stays. (A change to weight, unit, reps or
-- warm-up sends the set back to be judged again by the 20 lb hold, so the stamp is cleared by the server's trigger:
-- migration 11920, tested in 11920_set_edit_rejudge.test.sql.)
select test_as('20010000-0000-0000-0000-00000000000a');
select pg_temp.ok(pg_temp.touched($$update public.set_logs set half = true where id = '20010000-0000-0000-0000-00000000a001'$$) = 1, 'app changes a non-lift column after stamping');
select pg_temp.fails($$update public.set_logs set logged_on_pro = null where id = '20010000-0000-0000-0000-00000000a001'$$, 'app clears logged_on_pro');
select pg_temp.ok((select logged_on_pro from public.set_logs where id = '20010000-0000-0000-0000-00000000a001'), 'stamp still there');

-- Retries: the same phone-made id sent three times leaves one row.
insert into public.set_logs (id, session_id, exercise_id, set_number, weight, unit, reps, done, logged_at)
values ('20010000-0000-0000-0000-00000000a002', '20010000-0000-0000-0000-0000000005a1', 'barbell-deadlift', 2, 245, 'lb', 5, true, now())
on conflict (id) do nothing;
insert into public.set_logs (id, session_id, exercise_id, set_number, weight, unit, reps, done, logged_at)
values ('20010000-0000-0000-0000-00000000a002', '20010000-0000-0000-0000-0000000005a1', 'barbell-deadlift', 2, 245, 'lb', 5, true, now())
on conflict (id) do nothing;
-- The sync's upsert form: a resend with a later change updates the same row.
insert into public.set_logs (id, session_id, exercise_id, set_number, weight, unit, reps, done, logged_at)
values ('20010000-0000-0000-0000-00000000a002', '20010000-0000-0000-0000-0000000005a1', 'barbell-deadlift', 2, 250, 'lb', 5, true, now())
on conflict (id) do update set weight = excluded.weight, reps = excluded.reps, done = excluded.done;
select pg_temp.ok((select count(*) from public.set_logs where id = '20010000-0000-0000-0000-00000000a002') = 1, 'one row after three sends');
select pg_temp.ok((select weight from public.set_logs where id = '20010000-0000-0000-0000-00000000a002') = 250, 'upsert kept the newest weight');
-- A plain insert of the same id is refused (primary key), never duplicated.
select pg_temp.ok(pg_temp.fails($$insert into public.set_logs (id, session_id, exercise_id, set_number, weight, unit, reps)
  values ('20010000-0000-0000-0000-00000000a002', '20010000-0000-0000-0000-0000000005a1', 'barbell-deadlift', 2, 245, 'lb', 5)$$, 'plain resend') = '23505', 'plain resend hits the key');
-- A second row with a new id for the same set number is refused while the first is live.
select pg_temp.ok(pg_temp.fails($$insert into public.set_logs (id, session_id, exercise_id, set_number, weight, unit, reps)
  values (gen_random_uuid(), '20010000-0000-0000-0000-0000000005a1', 'barbell-deadlift', 2, 245, 'lb', 5)$$, 'second set 2') = '23505', 'one live row per set number');

-- Sessions, picked exercises, stars and saved workouts resend the same way.
insert into public.workout_sessions (id, status, day, started_at) values ('20010000-0000-0000-0000-0000000005a1', 'in_progress', '2026-12-08', now()) on conflict (id) do nothing;
insert into public.session_exercises (session_id, exercise_id, position) values ('20010000-0000-0000-0000-0000000005a1', 'barbell-deadlift', 0)
  on conflict (session_id, exercise_id) do update set position = excluded.position;
insert into public.favorites (exercise_id) values ('pull-up') on conflict do nothing;
insert into public.favorites (exercise_id) values ('pull-up') on conflict (user_id, exercise_id) do update set deleted_at = null;
insert into public.starred_groups (group_name) values ('Back') on conflict do nothing;
insert into public.starred_groups (group_name) values ('Back') on conflict do nothing;
insert into public.saved_workouts (id, saved_on, unit, groups) values ('20010000-0000-0000-0000-00000000aaa1', '2026-12-08', 'lb', '{Back}') on conflict (id) do nothing;
insert into public.saved_workouts (id, saved_on, unit, groups) values ('20010000-0000-0000-0000-00000000aaa1', '2026-12-08', 'lb', '{Back}') on conflict (id) do nothing;
select pg_temp.ok((select count(*) from public.workout_sessions) = 1, 'one session after resend');
select pg_temp.ok((select count(*) from public.session_exercises) = 1, 'one picked exercise after resend');
select pg_temp.ok((select count(*) from public.favorites) = 1, 'one starred exercise after starring twice');
select pg_temp.ok((select count(*) from public.starred_groups) = 1, 'one starred group after starring twice');
select pg_temp.ok((select count(*) from public.saved_workouts) = 1, 'one saved workout after resend');
-- Only one workout in progress, and one planned workout per day.
select pg_temp.fails($$insert into public.workout_sessions (status, day, started_at) values ('in_progress', '2026-12-08', now())$$, 'second workout in progress');
insert into public.workout_sessions (status, day) values ('planned', '2026-12-09');
select pg_temp.fails($$insert into public.workout_sessions (status, day) values ('planned', '2026-12-09')$$, 'second planned workout the same day');
reset role;

-- B resending a row with A's id can neither read nor overwrite it.
select test_as('20010000-0000-0000-0000-00000000000b');
insert into public.workout_sessions (id, status, day, started_at) values ('20010000-0000-0000-0000-0000000005b1', 'in_progress', '2026-12-08', now());
insert into public.session_exercises (session_id, exercise_id, position) values ('20010000-0000-0000-0000-0000000005b1', 'barbell-deadlift', 0);
select pg_temp.fails($$insert into public.set_logs (id, session_id, exercise_id, set_number, weight, unit, reps)
  values ('20010000-0000-0000-0000-00000000a002', '20010000-0000-0000-0000-0000000005b1', 'barbell-deadlift', 1, 1, 'lb', 1)
  on conflict (id) do update set weight = excluded.weight$$, 'B overwrites A''s set by id');
select pg_temp.ok(pg_temp.touched($$insert into public.set_logs (id, session_id, exercise_id, set_number, weight, unit, reps)
  values ('20010000-0000-0000-0000-00000000a002', '20010000-0000-0000-0000-0000000005b1', 'barbell-deadlift', 1, 1, 'lb', 1)
  on conflict (id) do nothing$$) = 0, 'B''s do-nothing resend on A''s id adds nothing');
select pg_temp.fails($$insert into public.saved_workouts (id, saved_on, unit) values ('20010000-0000-0000-0000-00000000aaa1', '2026-12-08', 'kg')
  on conflict (id) do update set name = 'mine'$$, 'B overwrites A''s saved workout by id');
reset role;
select pg_temp.ok((select weight from public.set_logs where id = '20010000-0000-0000-0000-00000000a002') = 250, 'A''s set unchanged by B');
select pg_temp.ok((select user_id from public.set_logs where id = '20010000-0000-0000-0000-00000000a002') = '20010000-0000-0000-0000-00000000000a', 'A''s set still hers');

-- Value rules match the app (GYM-137, GYM-138): limits per unit, reps 1 to 999, set numbers 1 to 20 (GYM-915).
select test_as('20010000-0000-0000-0000-00000000000b');
select pg_temp.fails($$insert into public.set_logs (id, session_id, exercise_id, set_number, weight, unit, reps) values (gen_random_uuid(), '20010000-0000-0000-0000-0000000005b1', 'barbell-deadlift', 2, 10000, 'lb', 5)$$, '10000 lb');
select pg_temp.fails($$insert into public.set_logs (id, session_id, exercise_id, set_number, weight, unit, reps) values (gen_random_uuid(), '20010000-0000-0000-0000-0000000005b1', 'barbell-deadlift', 2, 4501, 'kg', 5)$$, '4501 kg');
select pg_temp.fails($$insert into public.set_logs (id, session_id, exercise_id, set_number, weight, unit, reps) values (gen_random_uuid(), '20010000-0000-0000-0000-0000000005b1', 'barbell-deadlift', 2, 100, 'lb', 0)$$, '0 reps');
select pg_temp.fails($$insert into public.set_logs (id, session_id, exercise_id, set_number, weight, unit, reps) values (gen_random_uuid(), '20010000-0000-0000-0000-0000000005b1', 'barbell-deadlift', 21, 100, 'lb', 5)$$, 'set 21');
select pg_temp.fails($$insert into public.set_logs (id, session_id, exercise_id, set_number, weight, unit, reps) values (gen_random_uuid(), '20010000-0000-0000-0000-0000000005b1', 'barbell-deadlift', 2, 100, 'stone', 5)$$, 'unknown unit');
select pg_temp.fails($$insert into public.set_logs (id, session_id, exercise_id, set_number, weight, unit, reps) values (gen_random_uuid(), '20010000-0000-0000-0000-0000000005b1', 'pull-up', 2, 0, 'lb', 5)$$, 'set for an exercise not picked');
insert into public.set_logs (id, session_id, exercise_id, set_number, weight, unit, reps, half)
values ('20010000-0000-0000-0000-00000000b002', '20010000-0000-0000-0000-0000000005b1', 'barbell-deadlift', 2, 9999, 'lb', 7.5, true);
insert into public.set_logs (id, session_id, exercise_id, set_number, weight, unit, reps)
values ('20010000-0000-0000-0000-00000000b003', '20010000-0000-0000-0000-0000000005b1', 'barbell-deadlift', 3, 4500, 'kg', 999);
select pg_temp.ok((select reps from public.set_logs where id = '20010000-0000-0000-0000-00000000b002') = 7.5, 'decimal reps and a half set kept');
reset role;
