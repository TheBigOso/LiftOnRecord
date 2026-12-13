-- Leaderboard privacy and ranks (GYM-21.3, GYM-21.4, GYM-46.1, GYM-68.1, GYM-71.1, GYM-148, GYM-149, GYM-150).
-- People: M ...4501 (me, Pro), F1 ...4502 (friend, leaderboards on), F2 ...4503 (friend, leaderboards off),
-- W1 ...4504 (world, class, ratio, age on), W2 ...4505 (world on, the rest off), W3 ...4506 (world off),
-- X ...4507 (world on, blocked by M), Z ...4508 (Free).
-- GYM-289.1: this test is about the Free plan, so it runs with the Pro-for-everyone switch off (the test rolls back).
select public.service_set_pro_for_everyone(false);
insert into auth.users (id, email)
select ('00000000-0000-0000-0000-00000000450' || n)::uuid, 'u450' || n || '@example.com' from generate_series(1, 8) n;
-- With the accounts stream present, plan and role rows point at a profile, so each person gets one.
do $$ begin
  if to_regclass('public.profiles') is not null then
    execute $q$insert into public.profiles (id, profile_name, tag_number)
      select id, 'T' || right(id::text, 4), 1 from auth.users
      where id::text like '00000000-0000-0000-0000-0000000045%' on conflict do nothing$q$;
  end if;
end $$;
create table if not exists public.entitlements (user_id uuid primary key, plan text not null, ends_at timestamptz);
insert into public.entitlements (user_id, plan) values ('00000000-0000-0000-0000-000000004501', 'pro');
insert into public.friendships (requester_id, addressee_id, status) values
  ('00000000-0000-0000-0000-000000004501', '00000000-0000-0000-0000-000000004502', 'accepted'),
  ('00000000-0000-0000-0000-000000004503', '00000000-0000-0000-0000-000000004501', 'accepted');
insert into public.sharing_settings (user_id, leaderboards) values
  ('00000000-0000-0000-0000-000000004502', true), ('00000000-0000-0000-0000-000000004503', false);
insert into public.leaderboard_prefs (user_id, world, weight_class, ratio, age_group) values
  ('00000000-0000-0000-0000-000000004504', true, true, true, true),
  ('00000000-0000-0000-0000-000000004505', true, false, false, false),
  ('00000000-0000-0000-0000-000000004506', false, true, true, true),
  ('00000000-0000-0000-0000-000000004507', true, true, true, true),
  ('00000000-0000-0000-0000-000000004508', true, true, true, true);
insert into public.blocks (blocker_id, blocked_id) values ('00000000-0000-0000-0000-000000004501', '00000000-0000-0000-0000-000000004507');
-- What the ranks job writes (service only).
set local role service_role;
insert into public.leaderboard_rows (user_id, exercise_id, range_key, best_weight, best_reps, moved, body_weight_lb, weight_class, birth_year, held_count)
select ('00000000-0000-0000-0000-00000000450' || n)::uuid, e, '90d', best, 5, moved, bw, cls, born, held
from (values
  (1, 225, 10000, 196, 200, extract(year from current_date)::int - 36, 2),
  (2, 200, 9000, 180, 180, 1990, 0),
  (3, 190, 8000, 170, 170, 1990, 0),
  (4, 250, 12000, 190, 190, extract(year from current_date)::int - 34, 1),
  (5, 240, 11000, 185, 190, extract(year from current_date)::int - 35, 0),
  (6, 300, 15000, 200, 200, 1990, 0),
  (7, 400, 20000, 210, 210, 1990, 0),
  (8, 100, 5000, 150, 150, 1990, 0)
) v (n, best, moved, bw, cls, born, held)
cross join (values ('barbell-bench-press'), ('all')) ex (e);
reset role;

-- A Free person gets no rows at all, not even their own.
select test_as('00000000-0000-0000-0000-000000004508');
do $$ begin
  assert (select count(*) from public.leaderboard('world', 'barbell-bench-press')) = 0, 'Free gets nothing (world)';
  assert (select count(*) from public.leaderboard('friends', 'barbell-bench-press')) = 0, 'Free gets nothing (friends)';
end $$;
reset role;

select test_as('00000000-0000-0000-0000-000000004501');
do $$ begin
  -- The table itself never leaves the server.
  begin
    perform 1 from public.leaderboard_rows;
    raise exception 'leaderboard_rows readable from the app';
  exception when insufficient_privilege then null; end;
  begin
    insert into public.leaderboard_rows (user_id, exercise_id, range_key) values ('00000000-0000-0000-0000-000000004501', 'x', '90d');
    raise exception 'leaderboard_rows writable from the app';
  exception when insufficient_privilege then null; end;
  assert (select count(*) from public.leaderboard_prefs) = 0, 'other people''s switches are hidden';

  -- Friends: me and F1 only (F2's leaderboards switch is off).
  assert (select array_agg(user_id order by rank) from public.leaderboard('friends', 'barbell-bench-press'))
       = array['00000000-0000-0000-0000-000000004501', '00000000-0000-0000-0000-000000004502']::uuid[], 'friends board';

  -- World: W1, W2 and me. Not W3 (world off), not X (blocked). Z shows too (world on; which of Z's sets count
  -- while Z is on Free is the ranks job's choice, GYM-151), so Z is left out of the order check.
  assert (select array_agg(user_id order by rank) from public.leaderboard('world', 'barbell-bench-press')
          where user_id <> '00000000-0000-0000-0000-000000004508')
       = array['00000000-0000-0000-0000-000000004504', '00000000-0000-0000-0000-000000004505', '00000000-0000-0000-0000-000000004501']::uuid[],
       'world board order';
  assert not exists (select 1 from public.leaderboard('world', 'barbell-bench-press')
                     where user_id in ('00000000-0000-0000-0000-000000004506', '00000000-0000-0000-0000-000000004507')),
       'world off and blocked people never appear';

  -- Ratios: hidden ratio is a dash (null), never the number.
  assert (select ratio is null and ratio_hidden from public.leaderboard('world', 'barbell-bench-press')
          where user_id = '00000000-0000-0000-0000-000000004505'), 'hidden ratio';
  assert (select ratio from public.leaderboard('world', 'barbell-bench-press')
          where user_id = '00000000-0000-0000-0000-000000004504') = 1.32, 'shared ratio';
  assert (select ratio from public.leaderboard('world', 'barbell-bench-press') where is_me) = 1.15, 'my ratio always shows to me';
  assert (select bool_and(ratio is null and not ratio_hidden) from public.leaderboard('world', 'all')), 'no ratio on All exercises';

  -- Held lifts: only on my row.
  assert (select held_count from public.leaderboard('world', 'barbell-bench-press') where is_me) = 2, 'my held lifts';
  assert (select sum(held_count) from public.leaderboard('world', 'barbell-bench-press') where not is_me) = 0, 'nobody else''s held lifts';

  -- Weight class 190: W1 only (W2 has the class switch off), plus my own row.
  assert (select array_agg(user_id order by rank) from public.leaderboard('world', 'barbell-bench-press', '90d', array[190]))
       = array['00000000-0000-0000-0000-000000004504', '00000000-0000-0000-0000-000000004501']::uuid[], 'class filter';
  -- Age group 30 to 39: W1 only (W2 has the age switch off), plus my own row.
  assert (select array_agg(user_id order by rank) from public.leaderboard('world', 'barbell-bench-press', '90d', '{}', '30s')
          where user_id <> '00000000-0000-0000-0000-000000004508')
       = array['00000000-0000-0000-0000-000000004504', '00000000-0000-0000-0000-000000004501']::uuid[], 'age filter';

  -- Sort by ratio: hidden ratios at the bottom whichever way.
  assert (select array_agg(user_id order by rank) from public.leaderboard('world', 'barbell-bench-press', '90d', '{}', 'all', 'ratio', 'desc')
          where user_id <> '00000000-0000-0000-0000-000000004508')
       = array['00000000-0000-0000-0000-000000004504', '00000000-0000-0000-0000-000000004501', '00000000-0000-0000-0000-000000004505']::uuid[],
       'ratio high first, hidden last';
  assert (select array_agg(user_id order by rank) from public.leaderboard('world', 'barbell-bench-press', '90d', '{}', 'all', 'ratio', 'asc')
          where user_id <> '00000000-0000-0000-0000-000000004508')
       = array['00000000-0000-0000-0000-000000004501', '00000000-0000-0000-0000-000000004504', '00000000-0000-0000-0000-000000004505']::uuid[],
       'ratio low first, hidden still last';
  -- Weight moved, lowest first.
  assert (select user_id from public.leaderboard('world', 'barbell-bench-press', '90d', '{}', 'all', 'moved', 'asc') where rank = 1)
       = '00000000-0000-0000-0000-000000004508', 'moved low first';
  -- Nothing comes back for a range with no rows; only me with no rows at all is empty too.
  assert (select count(*) from public.leaderboard('world', 'barbell-bench-press', '1y')) = 0, 'empty range';

  -- My own switches: all off by default, mine to change.
  insert into public.leaderboard_prefs (starred_classes, ticked_classes) values ('{190, 200}', '{200}');
  assert (select not (world or weight_class or ratio or age_group) and opening_sort = 'moved' from public.leaderboard_prefs), 'off by default';
  begin
    update public.leaderboard_prefs set starred_classes = '{195}';
    raise exception 'a class that does not exist was saved';
  exception when check_violation then null; end;
end $$;
reset role;

-- W1 turns world off: gone at once, before the job runs again.
update public.leaderboard_prefs set world = false where user_id = '00000000-0000-0000-0000-000000004504';
select test_as('00000000-0000-0000-0000-000000004501');
do $$ begin
  assert not exists (select 1 from public.leaderboard('world', 'barbell-bench-press') where user_id = '00000000-0000-0000-0000-000000004504'),
    'switch off hides at once';
end $$;
reset role;

-- F1 turns the leaderboards sharing switch off: gone from the friends board at once.
update public.sharing_settings set leaderboards = false where user_id = '00000000-0000-0000-0000-000000004502';
select test_as('00000000-0000-0000-0000-000000004501');
do $$ begin
  assert (select count(*) from public.leaderboard('friends', 'barbell-bench-press')) = 1, 'only my own row is left';
end $$;
reset role;

-- No-cheating checks.
do $$ begin
  assert public.lift_hold_reasons(245, 3, 225, 196, 120, 0) = '{}', 'exactly 20 lb over is not held';
  assert public.lift_hold_reasons(246, 3, 225, 196, 120, 0) = '{over_previous_best}', '21 lb over is held';
  assert 'reps_out_of_range' = any (public.lift_hold_reasons(600, 60, null, 200, 300, 0)), '60 reps at 3x body weight';
  assert 'too_fast' = any (public.lift_hold_reasons(100, 10, 100, 200, 4, 0)), 'set too fast';
  assert 'body_weight_jump' = any (public.lift_hold_reasons(100, 10, 100, 200, 120, -11)), 'body weight jump';
  assert 'weight_out_of_range' = any (public.lift_hold_reasons(2000, 1, null, 200, 120, 0)), 'impossible weight';
end $$;

-- The review queue: the owner sees "Pending review", nobody else does, and only the service writes.
-- The held set is a real set row (integrator 9010: set_log_id points at set_logs).
insert into public.workout_sessions (id, user_id, status, day, started_at, finished_at)
values ('00000000-0000-0000-0000-0000000045f1', '00000000-0000-0000-0000-000000004501', 'finished', current_date, now() - interval '1 hour', now());
insert into public.session_exercises (session_id, exercise_id, user_id, position)
values ('00000000-0000-0000-0000-0000000045f1', 'barbell-bench-press', '00000000-0000-0000-0000-000000004501', 0);
insert into public.set_logs (id, user_id, session_id, exercise_id, set_number, weight, unit, reps, done, logged_at, held_for_review)
values ('00000000-0000-0000-0000-0000000045f2', '00000000-0000-0000-0000-000000004501', '00000000-0000-0000-0000-0000000045f1',
        'barbell-bench-press', 1, 400, 'lb', 3, true, now(), true);
set local role service_role;
insert into public.lift_reviews (set_log_id, user_id, exercise_id, reasons)
values ('00000000-0000-0000-0000-0000000045f2', '00000000-0000-0000-0000-000000004501', 'barbell-bench-press', '{over_previous_best}');
reset role;
select test_as('00000000-0000-0000-0000-000000004501');
do $$ begin
  assert (select status from public.lift_reviews) = 'held', 'owner sees pending review';
  begin
    update public.lift_reviews set status = 'approved';
    raise exception 'owner approved their own lift';
  exception when insufficient_privilege then null; end;
end $$;
reset role;
select test_as('00000000-0000-0000-0000-000000004502');
do $$ begin
  assert (select count(*) from public.lift_reviews) = 0, 'nobody else sees held lifts';
end $$;
reset role;

-- GYM-289.1: this test does not roll back, so put the Pro-for-everyone switch back on for the tests after it.
reset role;
select public.service_set_pro_for_everyone(true);
