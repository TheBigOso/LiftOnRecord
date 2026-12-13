-- Batch 3 finding F4: an edited set is judged by the 20 lb hold again. The trigger set_logs_rejudge clears the stamp
-- (logged_on_pro) when a stamped set changes weight, unit, reps or warm-up, and keeps rejudge_floor_lb (the best the
-- set counted at before the edit) for the worker. The worker's own judging is tested in services/crates/worker
-- (tests/jobs.rs, tests starting f4_). Fails by raising an exception.

create function pg_temp.ok(cond boolean, msg text) returns void language plpgsql as $$
begin if cond is not true then raise exception 'FAIL: %', msg; end if; end $$;
create function pg_temp.fails(stmt text, msg text) returns text language plpgsql as $$
begin
  begin execute stmt; exception when others then return sqlstate; end;
  raise exception 'FAIL (should have been refused): %', msg;
end $$;
-- The server (the worker, service_role) stamps a set after judging it.
create function pg_temp.server_stamps(set_id uuid, held boolean) returns void language plpgsql as $$
begin
  set local role service_role;
  update public.set_logs set logged_on_pro = true, held_for_review = held where id = set_id;
  reset role;
end $$;
create function pg_temp.stamp_of(set_id uuid) returns boolean language sql as $$
  select logged_on_pro from public.set_logs where id = set_id $$;
create function pg_temp.floor_of(set_id uuid) returns numeric language sql as $$
  select round(rejudge_floor_lb, 1) from public.set_logs where id = set_id $$;

insert into auth.users (id, email) values
  ('11920000-0000-0000-0000-00000000000a', 'a11920@test.local'),
  ('11920000-0000-0000-0000-00000000000b', 'b11920@test.local');

-- The trigger exists and runs after the guard (2010) and before the touch trigger, by name.
select pg_temp.ok((select count(*) = 1 from pg_trigger where tgrelid = 'public.set_logs'::regclass and tgname = 'set_logs_rejudge' and not tgisinternal), 'trigger exists');
select pg_temp.ok('set_logs_guard' < 'set_logs_rejudge' and 'set_logs_rejudge' < 'set_logs_touch', 'trigger order by name: guard, rejudge, touch');
select pg_temp.ok(not has_function_privilege('authenticated', 'public.training_rejudge_set_logs()', 'execute'), 'nobody runs the trigger function directly');

select test_as('11920000-0000-0000-0000-00000000000a');
insert into public.workout_sessions (id, status, day, started_at, finished_at)
values ('11920000-0000-0000-0000-0000000005a1', 'finished', '2026-12-08', '2026-12-08 17:00Z', '2026-12-08 18:00Z');
insert into public.session_exercises (session_id, exercise_id, position)
values ('11920000-0000-0000-0000-0000000005a1', 'barbell-bench-press', 0);
insert into public.set_logs (id, session_id, exercise_id, set_number, weight, unit, reps, done, logged_at) values
  ('11920000-0000-0000-0000-00000000a001', '11920000-0000-0000-0000-0000000005a1', 'barbell-bench-press', 1, 135, 'lb', 5, true, '2026-12-08 17:05Z'),
  ('11920000-0000-0000-0000-00000000a002', '11920000-0000-0000-0000-0000000005a1', 'barbell-bench-press', 2, 135, 'lb', 5, true, '2026-12-08 17:15Z'),
  ('11920000-0000-0000-0000-00000000a003', '11920000-0000-0000-0000-0000000005a1', 'barbell-bench-press', 3, 135, 'lb', 5, true, '2026-12-08 17:25Z'),
  ('11920000-0000-0000-0000-00000000a004', '11920000-0000-0000-0000-0000000005a1', 'barbell-bench-press', 4, 135, 'lb', 5, true, '2026-12-08 17:35Z');

-- A new row: nothing is stamped, no floor, and the app cannot send a floor.
select pg_temp.ok(pg_temp.stamp_of('11920000-0000-0000-0000-00000000a001') is null, 'new set not stamped');
select pg_temp.ok(pg_temp.floor_of('11920000-0000-0000-0000-00000000a001') is null, 'new set has no floor');
insert into public.set_logs (id, session_id, exercise_id, set_number, weight, unit, reps, rejudge_floor_lb)
values ('11920000-0000-0000-0000-00000000a005', '11920000-0000-0000-0000-0000000005a1', 'barbell-bench-press', 5, 100, 'lb', 5, 9999);
select pg_temp.ok(pg_temp.floor_of('11920000-0000-0000-0000-00000000a005') is null, 'an insert cannot set the floor');

-- Editing a set that was never judged changes nothing about the stamp or floor (it is judged as new anyway).
update public.set_logs set weight = 140 where id = '11920000-0000-0000-0000-00000000a001';
select pg_temp.ok(pg_temp.stamp_of('11920000-0000-0000-0000-00000000a001') is null and pg_temp.floor_of('11920000-0000-0000-0000-00000000a001') is null,
  'editing an unjudged set leaves no floor');

-- The worker judges sets 1 to 4 (not held) and stamps them.
select pg_temp.server_stamps(('11920000-0000-0000-0000-00000000a00' || n)::uuid, false) from generate_series(1, 4) n;
select test_as('11920000-0000-0000-0000-00000000000a');
select pg_temp.ok(pg_temp.stamp_of('11920000-0000-0000-0000-00000000a001') and pg_temp.stamp_of('11920000-0000-0000-0000-00000000a004'), 'worker stamped');

-- 1. F4: the app edits 135 lb to 400 lb. The stamp is cleared (judge again), the old 135 is kept as the floor,
--    held_for_review is not touched by the app's edit.
update public.set_logs set weight = 400 where id = '11920000-0000-0000-0000-00000000a002';
select pg_temp.ok(pg_temp.stamp_of('11920000-0000-0000-0000-00000000a002') is null, 'weight edit clears the stamp');
select pg_temp.ok(pg_temp.floor_of('11920000-0000-0000-0000-00000000a002') = 135, 'floor is the old 135 lb');
select pg_temp.ok(not (select held_for_review from public.set_logs where id = '11920000-0000-0000-0000-00000000a002'), 'the edit itself holds nothing; the worker decides');

-- 2. Reps, unit and warm-up edits clear it too; kg is stored as lb in the floor.
update public.set_logs set reps = 8 where id = '11920000-0000-0000-0000-00000000a003';
select pg_temp.ok(pg_temp.stamp_of('11920000-0000-0000-0000-00000000a003') is null and pg_temp.floor_of('11920000-0000-0000-0000-00000000a003') = 135, 'reps edit clears the stamp');
update public.set_logs set unit = 'kg' where id = '11920000-0000-0000-0000-00000000a004';
select pg_temp.ok(pg_temp.stamp_of('11920000-0000-0000-0000-00000000a004') is null and pg_temp.floor_of('11920000-0000-0000-0000-00000000a004') = 135, 'unit edit clears the stamp, floor 135 lb');
reset role;
select pg_temp.server_stamps('11920000-0000-0000-0000-00000000a004', false);
select test_as('11920000-0000-0000-0000-00000000000a');
-- It now counts as 135 kg (297.6 lb); a later edit keeps the best it counted at.
update public.set_logs set weight = 100 where id = '11920000-0000-0000-0000-00000000a004';
select pg_temp.ok(pg_temp.floor_of('11920000-0000-0000-0000-00000000a004') = 297.6, 'floor takes the best it counted at (135 kg is 297.6 lb)');

-- 3. A change that is not the lift keeps the stamp: set number, half set (the app cannot move logged_at of a checked set), a second edit before the worker ran.
reset role;
select pg_temp.server_stamps('11920000-0000-0000-0000-00000000a003', false);
select test_as('11920000-0000-0000-0000-00000000000a');
update public.set_logs set set_number = 6 where id = '11920000-0000-0000-0000-00000000a003';
update public.set_logs set half = true where id = '11920000-0000-0000-0000-00000000a003';
select pg_temp.ok(pg_temp.stamp_of('11920000-0000-0000-0000-00000000a003'), 'set number and half-set edits keep the stamp');
update public.set_logs set weight = 150 where id = '11920000-0000-0000-0000-00000000a002';
select pg_temp.ok(pg_temp.floor_of('11920000-0000-0000-0000-00000000a002') = 135, 'a second edit before the worker ran keeps the floor');

-- 4. A held value never raises the floor: set 2 (400, held by the worker), then edited again.
reset role;
select pg_temp.server_stamps('11920000-0000-0000-0000-00000000a002', true);
select test_as('11920000-0000-0000-0000-00000000000a');
update public.set_logs set weight = 800 where id = '11920000-0000-0000-0000-00000000a002';
select pg_temp.ok(pg_temp.floor_of('11920000-0000-0000-0000-00000000a002') = 135, 'a held number never raises the floor');

-- 5. The app still cannot write the server columns, directly or by editing.
select pg_temp.ok(pg_temp.fails($$update public.set_logs set logged_on_pro = false where id = '11920000-0000-0000-0000-00000000a003'$$, 'app stamps') = '42501', 'app cannot stamp');
select pg_temp.ok(pg_temp.fails($$update public.set_logs set held_for_review = true where id = '11920000-0000-0000-0000-00000000a003'$$, 'app holds') = '42501', 'app cannot hold');
select pg_temp.ok(pg_temp.fails($$update public.set_logs set logged_on_pro = null, weight = 1 where id = '11920000-0000-0000-0000-00000000a003'$$, 'app clears the stamp itself') = '42501', 'app cannot clear the stamp itself');
update public.set_logs set rejudge_floor_lb = 0 where id = '11920000-0000-0000-0000-00000000a002';
select pg_temp.ok(pg_temp.floor_of('11920000-0000-0000-0000-00000000a002') = 135, 'the app cannot write the floor');

-- 6. Upsert, the way the app sync writes an edit: same id, new weight.
reset role;
select pg_temp.server_stamps('11920000-0000-0000-0000-00000000a003', false);
select test_as('11920000-0000-0000-0000-00000000000a');
insert into public.set_logs (id, session_id, exercise_id, set_number, weight, unit, reps, done, logged_at)
values ('11920000-0000-0000-0000-00000000a003', '11920000-0000-0000-0000-0000000005a1', 'barbell-bench-press', 6, 400, 'lb', 8, true, '2026-12-08 17:25Z')
on conflict (id) do update set weight = excluded.weight, reps = excluded.reps;
select pg_temp.ok(pg_temp.stamp_of('11920000-0000-0000-0000-00000000a003') is null and pg_temp.floor_of('11920000-0000-0000-0000-00000000a003') = 135,
  'an upserted edit clears the stamp too');

-- 7. Warm-up toggled off on a judged warm-up: judged again, and the warm-up weight never was a floor.
reset role;
update public.set_logs set warm_up = true, weight = 300 where id = '11920000-0000-0000-0000-00000000a001';
select pg_temp.server_stamps('11920000-0000-0000-0000-00000000a001', false);
select test_as('11920000-0000-0000-0000-00000000000a');
update public.set_logs set warm_up = false where id = '11920000-0000-0000-0000-00000000a001';
select pg_temp.ok(pg_temp.stamp_of('11920000-0000-0000-0000-00000000a001') is null, 'turning a warm-up into a real set clears the stamp');
select pg_temp.ok(pg_temp.floor_of('11920000-0000-0000-0000-00000000a001') = 140, 'a warm-up weight is never a floor (it stays the 140 lb it counted at before)');

-- 8. Row level security is unchanged: another person cannot edit it.
select test_as('11920000-0000-0000-0000-00000000000b');
select pg_temp.ok((select count(*) from public.set_logs where id = '11920000-0000-0000-0000-00000000a002') = 0, 'another person cannot read the set');
update public.set_logs set weight = 1 where id = '11920000-0000-0000-0000-00000000a002';
reset role;
select pg_temp.ok((select weight from public.set_logs where id = '11920000-0000-0000-0000-00000000a002') = 800, 'another person cannot change it');
