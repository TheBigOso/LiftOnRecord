-- Training stream: saved workouts (one copy per finished workout, one coach row) and Recently removed workouts
-- (30 days to restore, hidden after, deleted by the server at 90 days). Fails by raising an exception.

create function pg_temp.ok(cond boolean, msg text) returns void language plpgsql as $$
begin if cond is not true then raise exception 'FAIL: %', msg; end if; end $$;
create function pg_temp.touched(stmt text) returns bigint language plpgsql as $$
declare n bigint; begin execute stmt; get diagnostics n = row_count; return n; end $$;
create function pg_temp.fails(stmt text, msg text) returns text language plpgsql as $$
begin
  begin execute stmt; exception when others then return sqlstate; end;
  raise exception 'FAIL (should have been refused): %', msg;
end $$;

insert into auth.users (id, email) values ('20030000-0000-0000-0000-00000000000a', 'a2003@test.local');
select test_as('20030000-0000-0000-0000-00000000000a');

insert into public.workout_sessions (id, status, day, started_at, finished_at)
values ('20030000-0000-0000-0000-0000000005a1', 'finished', '2026-12-07', '2026-12-07 17:00Z', '2026-12-07 18:00Z');

-- Save as a workout, with its exercises in order (GYM-192).
insert into public.saved_workouts (id, name, groups, saved_on, unit, source_session_id)
values ('20030000-0000-0000-0000-00000000aaa1', 'Push day', '{Chest,Shoulders}', '2026-12-07', 'lb', '20030000-0000-0000-0000-0000000005a1');
insert into public.saved_workout_exercises (saved_workout_id, exercise_id, position, sets) values
  ('20030000-0000-0000-0000-00000000aaa1', 'barbell-bench-press', 0, '[{"weight": 155, "reps": 8}, {"weight": 155, "reps": 8}, {"weight": 155, "reps": 8}, {"weight": 155, "reps": 4, "half": true}]'),
  ('20030000-0000-0000-0000-00000000aaa1', 'dumbbell-lateral-raise', 1, '[{"weight": 20, "reps": 12.5, "drop_set": true}]');

-- Tapping Save as a workout twice keeps one copy: a second row from the same workout is refused.
select pg_temp.ok(pg_temp.fails($$insert into public.saved_workouts (id, saved_on, unit, source_session_id)
  values ('20030000-0000-0000-0000-00000000aaa9', '2026-12-07', 'lb', '20030000-0000-0000-0000-0000000005a1')$$, 'second copy') = '23505', 'one copy per finished workout');

-- Sets must be valid rows: 1 to 20 (GYM-915), weight 0 to 9999 and reps 1 to 999 with one decimal, only the last a half set.
select pg_temp.fails($$insert into public.saved_workout_exercises (saved_workout_id, exercise_id, position, sets) values ('20030000-0000-0000-0000-00000000aaa1', 'pull-up', 2, '[]')$$, 'no sets');
select pg_temp.fails($$insert into public.saved_workout_exercises (saved_workout_id, exercise_id, position, sets) values ('20030000-0000-0000-0000-00000000aaa1', 'pull-up', 2, '{"weight": 0, "reps": 5}')$$, 'not a list');
select pg_temp.fails($$insert into public.saved_workout_exercises (saved_workout_id, exercise_id, position, sets) values ('20030000-0000-0000-0000-00000000aaa1', 'pull-up', 2, '[{"weight": 0, "reps": 5, "half": true}, {"weight": 0, "reps": 5}]')$$, 'half set not last');
select pg_temp.fails($$insert into public.saved_workout_exercises (saved_workout_id, exercise_id, position, sets) values ('20030000-0000-0000-0000-00000000aaa1', 'pull-up', 2, '[{"weight": 0, "reps": 0}]')$$, '0 reps');
select pg_temp.fails($$insert into public.saved_workout_exercises (saved_workout_id, exercise_id, position, sets) values ('20030000-0000-0000-0000-00000000aaa1', 'pull-up', 2, '[{"weight": 10.25, "reps": 5}]')$$, 'two decimals');
select pg_temp.fails($$insert into public.saved_workout_exercises (saved_workout_id, exercise_id, position, sets) values ('20030000-0000-0000-0000-00000000aaa1', 'pull-up', 2, '[{"weight": 10000, "reps": 5}]')$$, 'too heavy');
select pg_temp.fails($$insert into public.saved_workout_exercises (saved_workout_id, exercise_id, position, sets) values ('20030000-0000-0000-0000-00000000aaa1', 'pull-up', 2, '[{"reps": 5}]')$$, 'no weight');
select pg_temp.fails($$insert into public.saved_workout_exercises (saved_workout_id, exercise_id, position, sets)
  values ('20030000-0000-0000-0000-00000000aaa1', 'pull-up', 2, (select jsonb_agg(jsonb_build_object('weight', 0, 'reps', 5)) from generate_series(1, 21)))$$, '21 sets');
select pg_temp.fails($$insert into public.saved_workout_exercises (saved_workout_id, exercise_id, position, sets) values ('20030000-0000-0000-0000-00000000aaa1', 'Pull Up!', 2, '[{"weight": 0, "reps": 5}]')$$, 'bad exercise id');

-- One coach row (GYM-177): a second is refused while the first is in the list.
insert into public.saved_workouts (id, name, saved_on, unit, is_coach) values ('20030000-0000-0000-0000-00000000cc01', 'From your coach', '2026-12-06', 'kg', true);
insert into public.saved_workout_exercises (saved_workout_id, exercise_id, position, sets) values ('20030000-0000-0000-0000-00000000cc01', 'push-up', 0, '[{"weight": 0, "reps": 15}]');
select pg_temp.fails($$insert into public.saved_workouts (id, saved_on, unit, is_coach) values ('20030000-0000-0000-0000-00000000cc02', '2026-12-08', 'kg', true)$$, 'second coach row');

-- The app never deletes a saved workout outright.
select pg_temp.fails($$delete from public.saved_workouts where id = '20030000-0000-0000-0000-00000000aaa1'$$, 'app deletes a saved workout');

-- Remove: the server's clock is used whatever the app sends, and the time cannot be moved afterwards.
update public.saved_workouts set removed_at = '2000-01-01' where id = '20030000-0000-0000-0000-00000000aaa1';
select pg_temp.ok((select removed_at > now() - interval '1 minute' from public.saved_workouts where id = '20030000-0000-0000-0000-00000000aaa1'), 'removed_at is the server''s now');
update public.saved_workouts set removed_at = now() + interval '10 years' where id = '20030000-0000-0000-0000-00000000aaa1';
select pg_temp.ok((select removed_at < now() + interval '1 minute' from public.saved_workouts where id = '20030000-0000-0000-0000-00000000aaa1'), 'removed_at cannot be pushed later');
select pg_temp.ok((select count(*) from public.recently_removed_workouts()) = 1, 'removed workout is listed');
select pg_temp.ok((select days_left = 30 and name = 'Push day' from public.recently_removed_workouts()), '30 days left');
select pg_temp.ok((select count(*) from public.saved_workout_exercises where saved_workout_id = '20030000-0000-0000-0000-00000000aaa1') = 2, 'its exercises are still there');
-- Once removed, saving the same finished workout again is allowed (the removed one no longer counts as the copy).
insert into public.saved_workouts (id, name, saved_on, unit, source_session_id)
values ('20030000-0000-0000-0000-00000000aaa2', 'Push day again', '2026-12-08', 'lb', '20030000-0000-0000-0000-0000000005a1');

-- Restore: back in the list with the same exercises and numbers. The new copy keeps the link to the session.
select pg_temp.ok((select (public.restore_saved_workout('20030000-0000-0000-0000-00000000aaa1')).removed_at is null), 'restore clears removed_at');
select pg_temp.ok((select count(*) from public.recently_removed_workouts()) = 0, 'list empty after restore');
select pg_temp.ok((select source_session_id is null from public.saved_workouts where id = '20030000-0000-0000-0000-00000000aaa1'), 'restored copy lets go of the session link held by the newer copy');
select pg_temp.ok((select sets -> 3 ->> 'half' = 'true' and jsonb_array_length(sets) = 4 from public.saved_workout_exercises where saved_workout_id = '20030000-0000-0000-0000-00000000aaa1' and exercise_id = 'barbell-bench-press'), 'restored with the same sets');
select pg_temp.fails($$select public.restore_saved_workout('20030000-0000-0000-0000-00000000aaa1')$$, 'restore a workout that is not removed');

-- The coach row: removed, a new coach workout accepted, then the old one restored joins the list (GYM-201).
update public.saved_workouts set removed_at = now() where id = '20030000-0000-0000-0000-00000000cc01';
insert into public.saved_workouts (id, name, saved_on, unit, is_coach) values ('20030000-0000-0000-0000-00000000cc02', 'New from your coach', '2026-12-08', 'kg', true);
select pg_temp.ok((select not (public.restore_saved_workout('20030000-0000-0000-0000-00000000cc01')).is_coach), 'old coach workout joins the list');
select pg_temp.ok((select count(*) from public.saved_workouts where is_coach) = 1, 'still one coach row');
-- Removed with the coach row empty: it goes back to the coach row.
update public.saved_workouts set removed_at = now() where id = '20030000-0000-0000-0000-00000000cc02';
select pg_temp.ok((select (public.restore_saved_workout('20030000-0000-0000-0000-00000000cc02')).is_coach), 'coach workout back in the coach row');
reset role;

-- Move the clock: removed 12 days ago shows 18 days left; removed 31 days ago is out of sight and cannot be restored.
update public.saved_workouts set removed_at = now() - interval '12 days 1 hour' where id = '20030000-0000-0000-0000-00000000aaa1';
update public.saved_workouts set removed_at = now() - interval '31 days' where id = '20030000-0000-0000-0000-00000000aaa2';
select test_as('20030000-0000-0000-0000-00000000000a');
select pg_temp.ok((select count(*) from public.recently_removed_workouts()) = 1, 'only the 12 day old one is listed');
select pg_temp.ok((select days_left = 18 from public.recently_removed_workouts()), '18 days left');
select pg_temp.ok((select count(*) from public.saved_workouts where id = '20030000-0000-0000-0000-00000000aaa2') = 0, '31 days: hidden');
select pg_temp.ok((select count(*) from public.saved_workout_exercises where saved_workout_id = '20030000-0000-0000-0000-00000000aaa2') = 0, '31 days: its exercises hidden');
select pg_temp.fails($$select public.restore_saved_workout('20030000-0000-0000-0000-00000000aaa2')$$, 'restore after 30 days');
select pg_temp.ok(pg_temp.touched($$update public.saved_workouts set removed_at = null where id = '20030000-0000-0000-0000-00000000aaa2'$$) = 0, 'cannot un-remove by hand after 30 days');
select pg_temp.ok(pg_temp.touched($$update public.saved_workouts set removed_at = null where id = '20030000-0000-0000-0000-00000000aaa1'$$) = 1, 'un-remove by hand within 30 days works like restore');
reset role;

-- Server clean-up: the 31 day old one stays (share link until day 90); at 90 days it is deleted with its exercises.
set local role service_role;
select pg_temp.ok(public.purge_removed_saved_workouts() = 0, 'nothing to delete before 90 days');
reset role;
update public.saved_workouts set removed_at = now() - interval '90 days 1 minute' where id = '20030000-0000-0000-0000-00000000aaa2';
insert into public.saved_workout_exercises (saved_workout_id, user_id, exercise_id, position, sets)
values ('20030000-0000-0000-0000-00000000aaa2', '20030000-0000-0000-0000-00000000000a', 'push-up', 0, '[{"weight": 0, "reps": 10}]');
set local role service_role;
select pg_temp.ok(public.purge_removed_saved_workouts() = 1, 'one deleted at 90 days');
reset role;
select pg_temp.ok((select count(*) from public.saved_workouts where id = '20030000-0000-0000-0000-00000000aaa2') = 0, 'gone');
select pg_temp.ok((select count(*) from public.saved_workout_exercises where saved_workout_id = '20030000-0000-0000-0000-00000000aaa2') = 0, 'its exercises gone');
select pg_temp.ok((select count(*) from public.saved_workouts where user_id = '20030000-0000-0000-0000-00000000000a') = 3, 'the other saved workouts stay');

-- The app cannot run the clean-up.
select test_as('20030000-0000-0000-0000-00000000000a');
select pg_temp.fails($$select public.purge_removed_saved_workouts()$$, 'app runs the clean-up');
reset role;
