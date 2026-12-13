-- AI coach daily cap and privacy, developer tickets (GYM-19.1, GYM-78, GYM-43.3).
-- People: P ...4601 (Pro), Q ...4602 (Free), V ...4603 (developer).
-- GYM-289.1: this test is about the Free plan, so it runs with the Pro-for-everyone switch off (the test rolls back).
select public.service_set_pro_for_everyone(false);
insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-000000004601', 'p4600@example.com'),
  ('00000000-0000-0000-0000-000000004602', 'q4600@example.com'),
  ('00000000-0000-0000-0000-000000004603', 'v4600@example.com');
-- With the accounts stream present, plan and role rows point at a profile, so each person gets one.
do $$ begin
  if to_regclass('public.profiles') is not null then
    execute $q$insert into public.profiles (id, profile_name, tag_number)
      select id, 'T' || right(id::text, 4), 1 from auth.users
      where id::text like '00000000-0000-0000-0000-0000000046%' on conflict do nothing$q$;
  end if;
end $$;
create table if not exists public.entitlements (user_id uuid primary key, plan text not null, ends_at timestamptz);
insert into public.entitlements (user_id, plan) values ('00000000-0000-0000-0000-000000004601', 'pro');
create table if not exists public.account_roles (user_id uuid primary key, role text not null);
insert into public.account_roles (user_id, role) values ('00000000-0000-0000-0000-000000004603', 'developer');

-- The service counts messages: 30 a day on Pro, then daily_limit; none on Free.
set local role service_role;
do $$
declare
  i integer;
  left_over integer;
begin
  for i in 1..30 loop
    left_over := public.coach_take_message('00000000-0000-0000-0000-000000004601', current_date);
  end loop;
  assert left_over = 0, '30th message leaves 0';
  begin
    perform public.coach_take_message('00000000-0000-0000-0000-000000004601', current_date);
    raise exception '31st message allowed';
  exception when raise_exception then
    if sqlerrm <> 'daily_limit' then raise; end if;
  end;
  assert public.coach_take_message('00000000-0000-0000-0000-000000004601', current_date + 1) = 29, 'new day, new count';
  begin
    perform public.coach_take_message('00000000-0000-0000-0000-000000004602', current_date);
    raise exception 'Free person used the coach';
  exception when raise_exception then
    if sqlerrm <> 'pro_only' then raise; end if;
  end;
  perform public.coach_record_usage('00000000-0000-0000-0000-000000004601', current_date, 3000, 300, 0.9);
  perform public.coach_record_usage('00000000-0000-0000-0000-000000004601', current_date, 3000, 300, 0.9);
  insert into public.coach_messages (user_id, role, body, suggested_plan) values
    ('00000000-0000-0000-0000-000000004601', 'user', 'What should I do for legs today?', null),
    ('00000000-0000-0000-0000-000000004601', 'coach', 'Try front squats.', '{"exercises": []}');
  insert into public.dev_tickets (number, title, kind, created_by) values ('GYM-208', 'Delete account', 'new_idea', '00000000-0000-0000-0000-000000004603');
end $$;
reset role;

select test_as('00000000-0000-0000-0000-000000004601');
do $$ begin
  assert (select messages from public.coach_usage where day = current_date) = 30, 'P reads own count';
  assert (select tokens_in from public.coach_usage where day = current_date) = 6000, 'tokens added up';
  assert (select cost_cents from public.coach_usage where day = current_date) = 1.8, 'cost added up';
  assert public.coach_messages_left(current_date) = 0, 'no messages left today';
  assert public.coach_messages_left(current_date + 2) = 30, '30 on a fresh day';
  assert (select count(*) from public.coach_messages) = 2, 'P reads own conversation';
  -- The app cannot get around the cap.
  begin
    perform public.coach_take_message('00000000-0000-0000-0000-000000004601', current_date + 5);
    raise exception 'app counted its own message';
  exception when insufficient_privilege then null; end;
  begin
    update public.coach_usage set messages = 0;
    raise exception 'app reset the count';
  exception when insufficient_privilege then null; end;
  begin
    insert into public.coach_messages (user_id, role, body) values ('00000000-0000-0000-0000-000000004601', 'coach', 'fake');
    raise exception 'app wrote a coach message';
  exception when insufficient_privilege then null; end;
  assert (select count(*) from public.dev_tickets) = 0, 'not a developer, no tickets';
end $$;
reset role;

select test_as('00000000-0000-0000-0000-000000004602');
do $$ begin
  assert (select count(*) from public.coach_messages) = 0, 'Q cannot read P''s conversation';
  assert (select count(*) from public.coach_usage) = 0, 'Q cannot read P''s usage';
  assert public.coach_messages_left(current_date) = 0, 'Free has no messages';
  assert (select count(*) from public.dev_tickets) = 0, 'Q sees no tickets';
end $$;
reset role;

select test_as('00000000-0000-0000-0000-000000004603');
do $$ begin
  assert (select count(*) from public.dev_tickets) = 1, 'developer reads tickets';
  assert (select count(*) from public.coach_usage) = 2, 'developer reads usage for the cost display';
  assert (select count(*) from public.coach_messages) = 0, 'developer never reads conversations';
  begin
    insert into public.dev_tickets (number, title) values ('GYM-209', 'x');
    raise exception 'app wrote a ticket';
  exception when insufficient_privilege then null; end;
end $$;
reset role;

-- Nobody signed out (anon) reads anything of stream 4.
set local role anon;
do $$
declare t text;
begin
  foreach t in array array['friendships', 'blocks', 'sharing_settings', 'contact_matches', 'invite_codes', 'activity_posts',
                           'kudos', 'progress_photos', 'photo_comparison_posts', 'exercise_comments', 'comment_likes',
                           'comment_reports', 'notifications', 'exercise_feedback', 'leaderboard_prefs', 'leaderboard_rows',
                           'lift_reviews', 'coach_messages', 'coach_usage', 'dev_tickets', 'findable_hashes', 'blocked_words'] loop
    begin
      execute format('select 1 from public.%I limit 1', t);
      raise exception 'anon read %', t;
    exception when insufficient_privilege then null; end;
  end loop;
end $$;
reset role;

-- Every stream 4 table has row level security on.
do $$
declare missing text;
begin
  select string_agg(c.relname, ', ') into missing
  from pg_class c join pg_namespace n on n.oid = c.relnamespace
  where n.nspname = 'public' and c.relkind = 'r' and not c.relrowsecurity
    and c.relname = any (array['friendships', 'blocks', 'sharing_settings', 'findable_hashes', 'contact_matches',
      'contact_match_usage', 'invite_codes', 'activity_posts', 'kudos', 'progress_photos', 'photo_analysis_consent',
      'photo_comparison_posts', 'blocked_words', 'exercise_comments', 'comment_likes', 'comment_reports', 'notifications',
      'exercise_feedback', 'leaderboard_prefs', 'leaderboard_rows', 'lift_reviews', 'coach_messages', 'coach_usage', 'dev_tickets']);
  assert missing is null, 'row level security off on: ' || missing;
end $$;

-- GYM-289.1: this test does not roll back, so put the Pro-for-everyone switch back on for the tests after it.
reset role;
select public.service_set_pro_for_everyone(true);
