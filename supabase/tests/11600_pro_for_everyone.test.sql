-- GYM-289.1 (server): everyone counts as Pro while the switch is on, and nothing changes while it is off (11600).
-- A Free account (plan row says Free) uses the Pro leaderboard, the AI coach, progress photo posting, a profile
-- picture and choosing its number with the switch on. With the switch off the same calls are refused as before.
-- A paid account keeps being recorded either way. Rolls back at the end.
\set ON_ERROR_STOP 1
create function pg_temp.ok(c boolean, label text) returns void language plpgsql as $$
begin if c is not true then raise exception 'FAILED: %', label; end if; end $$;
create function pg_temp.fails(stmt text, label text, want_hint text default null) returns void language plpgsql as $$
declare h text; m text;
begin
  begin execute stmt;
  exception when others then
    get stacked diagnostics h = pg_exception_hint, m = message_text;
    if want_hint is not null and coalesce(h, '') <> want_hint and m <> want_hint then
      raise exception 'FAILED: % (wrong error: %, hint %)', label, m, h;
    end if;
    return;
  end;
  raise exception 'FAILED: % (no error)', label;
end $$;
create function pg_temp.act_as(uid uuid) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', json_build_object('sub', uid, 'role', 'authenticated', 'aal', 'aal1')::text, true);
  execute 'set local role authenticated';
end $$;
create function pg_temp.as_db_owner() returns void language plpgsql as $$
begin perform set_config('request.jwt.claims', '', true); execute 'reset role'; end $$;
create function pg_temp.as_service() returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', json_build_object('role', 'service_role')::text, true);
  execute 'set local role service_role';
end $$;
create function pg_temp.as_anon() returns void language plpgsql as $$
begin perform set_config('request.jwt.claims', '{"role": "anon"}', true); execute 'set local role anon'; end $$;
\set A 'a1160000-0000-0000-0000-00000000000a'
\set B 'a1160000-0000-0000-0000-00000000000b'
\set N 'a1160000-0000-0000-0000-00000000000e'
\set Z 'a1160000-0000-0000-0000-0000000000ff'

-- The switch row is there and starts on, matching PRO_FOR_EVERYONE in the app.
select pg_temp.ok((select enabled from private.app_switches where name = 'pro_for_everyone'), 'the switch starts on');
select pg_temp.ok(public.pro_for_everyone(), 'pro_for_everyone() says on');

insert into auth.users (id, email) values (:'A', 'a11600@test.local'), (:'B', 'b11600@test.local'), (:'N', 'n11600@test.local');
select pg_temp.act_as(:'A'); select public.create_profile('Ann', 'UTC') is not null;
select pg_temp.act_as(:'B'); select public.create_profile('Ben', 'UTC') is not null;
select pg_temp.as_db_owner();
-- N has a login but never made a profile: not an account yet.

-- A is a Free account: the plan row says Free and is never touched by the switch.
select pg_temp.ok((select plan = 'free' from public.entitlements where user_id = :'A'), 'A starts on Free');
-- B is a paying account (recorded by the server as always).
select pg_temp.as_service();
select (public.service_set_entitlement(:'B', 'pro', 'monthly', 'app_store', true, now() + interval '1 month')).plan;
select pg_temp.as_db_owner();

-- What the ranks job writes (service only), and A's world switch, so A has a row to see.
insert into public.leaderboard_prefs (user_id, world) values (:'A', true), (:'B', true);
insert into public.leaderboard_rows (user_id, exercise_id, range_key, best_weight, best_reps, moved, body_weight_lb, weight_class, birth_year, held_count)
values (:'A', 'barbell-bench-press', '90d', 135, 5, 4000, 180, 180, 1990, 0),
       (:'B', 'barbell-bench-press', '90d', 225, 5, 9000, 190, 190, 1990, 0);

-- Two progress photos of A (same pose) and A's permission to analyse photos.
select pg_temp.act_as(:'A');
insert into public.progress_photos (id, pose, storage_path, taken_on) values
  ('a1160000-0000-0000-0000-0000000011b1', 'front', :'A' || '/f1.jpg', current_date - 30),
  ('a1160000-0000-0000-0000-0000000011b2', 'front', :'A' || '/f2.jpg', current_date);
insert into public.photo_analysis_consent (status) values ('allowed');
select pg_temp.as_db_owner();

-- ---------- Switch ON ----------
select pg_temp.ok(private.is_pro(:'A') and private.is_pro(:'B'), 'on: Free and paid accounts are both Pro');
select pg_temp.ok(not private.is_pro(null), 'on: no account, not Pro');
select pg_temp.ok(not private.is_pro(:'N'), 'on: a login with no profile is not an account, not Pro');
select pg_temp.ok(not private.is_pro(:'Z'), 'on: an unknown id is not Pro');
select pg_temp.ok(public.social_is_pro(:'A'), 'on: the social seam says Pro');
select pg_temp.ok((select plan = 'free' and billing_period is null from public.entitlements where user_id = :'A'), 'on: the Free plan row is untouched');

select pg_temp.act_as(:'A');
select pg_temp.ok(public.pro_for_everyone(), 'on: a signed-in person can ask whether the switch is on');
select pg_temp.ok((select bool_and(public.has_feature(f.feature)) from public.plan_features f), 'on: Free account has all six Pro features');
select pg_temp.ok((select count(*) = 6 from public.plan_features), 'on: still six Pro features listed');
select pg_temp.ok(not public.has_feature('no_such_feature'), 'on: unknown features are still refused');
-- Leaderboard (Pro only): A reads both boards, including their own row.
-- (Other tests leave rows on the board, so look for A's and B's rows by name instead of counting.)
select pg_temp.ok((select count(*) = 1 from public.leaderboard('world', 'barbell-bench-press') where is_me and moved = 4000)
              and (select count(*) = 1 from public.leaderboard('world', 'barbell-bench-press') where user_id = :'B' and moved = 9000),
  'on: Free account reads the world leaderboard');
select pg_temp.ok((select count(*) = 1 from public.leaderboard('friends', 'barbell-bench-press') where is_me), 'on: Free account reads the friends leaderboard');
-- Progress photo comparison post (Pro only).
select pg_temp.ok(public.post_photo_comparison('a1160000-0000-0000-0000-0000000011b1', 'a1160000-0000-0000-0000-0000000011b2') is not null,
  'on: Free account posts a photo comparison');
-- Profile picture and number choice (Pro only).
select public.set_avatar(:'A' || '/me.jpg');
select pg_temp.ok((select avatar_path = :'A' || '/me.jpg' from public.profiles where id = :'A'), 'on: Free account sets a profile picture');
select pg_temp.ok((select tag_number = 1234 from public.choose_tag(1234)), 'on: Free account chooses its number');
-- Ads: Pro sees none.
select pg_temp.ok((select is_pro and not show_video_ad and not show_banners from public.ad_status()), 'on: the ad call says Pro, no ads');
-- Others see the picture on the card while on.
select pg_temp.act_as(:'B');
select pg_temp.ok((select avatar_path = :'A' || '/me.jpg' from public.profile_cards where id = :'A'), 'on: others see the Free account''s picture');
select pg_temp.as_service();
-- The AI coach (Pro only): 30 a day, so after one message 29 are left.
select pg_temp.ok(public.coach_daily_cap(:'A') = 30, 'on: coach cap is 30 for a Free account');
select pg_temp.ok(public.coach_take_message(:'A', current_date) = 29, 'on: Free account sends a coach message');
select pg_temp.as_db_owner();

-- Paid plans are still recorded while the switch is on: the period opens and closes as before.
select pg_temp.ok((select count(*) = 1 from public.pro_periods where user_id = :'B' and ended_at is null), 'on: paid period recorded for B');
select pg_temp.as_service();
select (public.service_set_entitlement(:'B', 'free')).plan;
select pg_temp.as_db_owner();
select pg_temp.ok((select count(*) = 1 from public.pro_periods where user_id = :'B' and ended_at is not null), 'on: paid period closed for B');
select pg_temp.ok(private.is_pro(:'B'), 'on: B still counts as Pro after cancelling (everyone is Pro)');
select pg_temp.as_service();
select (public.service_set_entitlement(:'B', 'pro', 'monthly', 'app_store', true, now() + interval '1 month')).plan;
select pg_temp.as_db_owner();

-- Who may flip the switch: only the service.
select pg_temp.act_as(:'A');
select pg_temp.fails('select public.service_set_pro_for_everyone(false)', 'a signed-in person cannot flip the switch');
select pg_temp.fails('select * from private.app_switches', 'a signed-in person cannot read the switch table');
select pg_temp.fails('update private.app_switches set enabled = false', 'a signed-in person cannot write the switch table');
select pg_temp.fails('select private.has_paid_pro(' || quote_literal(:'A') || ')', 'a signed-in person cannot call has_paid_pro');
select pg_temp.as_anon();
select pg_temp.fails('select public.pro_for_everyone()', 'signed-out visitors cannot ask');
select pg_temp.fails('select public.service_set_pro_for_everyone(false)', 'signed-out visitors cannot flip the switch');
select pg_temp.as_service();
select pg_temp.fails('select public.service_set_pro_for_everyone(null)', 'null is refused', 'bad_switch');

-- ---------- Switch OFF: exactly as before ----------
select pg_temp.as_service();
select public.service_set_pro_for_everyone(false);
select pg_temp.as_db_owner();
select pg_temp.ok(not public.pro_for_everyone(), 'off: the switch reads off');
select pg_temp.ok(not private.is_pro(:'A'), 'off: the Free account is Free');
select pg_temp.ok(private.is_pro(:'B'), 'off: the paying account is Pro');
select pg_temp.ok(not public.social_is_pro(:'A') and public.social_is_pro(:'B'), 'off: the social seam follows the plan row');
select pg_temp.ok(private.has_paid_pro(:'B') and not private.has_paid_pro(:'A'), 'off: has_paid_pro agrees');

select pg_temp.act_as(:'A');
select pg_temp.ok(not public.pro_for_everyone(), 'off: signed-in people read the switch off');
select pg_temp.ok((select bool_and(not public.has_feature(f.feature)) from public.plan_features f), 'off: Free account has none of the Pro features');
select pg_temp.ok((select count(*) = 0 from public.leaderboard('world', 'barbell-bench-press')), 'off: Free account gets no world leaderboard rows');
select pg_temp.ok((select count(*) = 0 from public.leaderboard('friends', 'barbell-bench-press')), 'off: Free account gets no friends leaderboard rows');
select pg_temp.fails('select public.post_photo_comparison(''a1160000-0000-0000-0000-0000000011b1'', ''a1160000-0000-0000-0000-0000000011b2'')',
  'off: Free account cannot post a photo comparison', 'pro_only');
select pg_temp.fails(format('select public.set_avatar(%L)', :'A' || '/other.jpg'), 'off: Free account cannot upload a picture', 'needs_pro');
select pg_temp.fails('select public.choose_tag(4321)', 'off: Free account cannot choose a number', 'needs_pro');
select pg_temp.ok((select not is_pro from public.ad_status()), 'off: the ad call says Free');
select pg_temp.act_as(:'B');
select pg_temp.ok((select avatar_path is null from public.profile_cards where id = :'A'), 'off: the picture is hidden on the card again (kept on file)');
select pg_temp.ok((select count(*) = 1 from public.leaderboard('world', 'barbell-bench-press') where is_me and moved = 9000)
              and (select count(*) = 1 from public.leaderboard('world', 'barbell-bench-press') where user_id = :'A' and moved = 4000),
  'off: the paying account still reads the leaderboard');
select pg_temp.as_service();
select pg_temp.ok(public.coach_daily_cap(:'A') = 0, 'off: coach cap is 0 for the Free account');
select pg_temp.fails(format('select public.coach_take_message(%L, current_date)', :'A'), 'off: Free account cannot use the coach', 'pro_only');
select pg_temp.ok(public.coach_daily_cap(:'B') = 30, 'off: coach cap is 30 for the paying account');
select pg_temp.as_db_owner();
select pg_temp.ok((select avatar_path = :'A' || '/me.jpg' from public.profiles where id = :'A'), 'off: the picture is still on file');

-- A plan that has ended is Free again while off.
select pg_temp.as_service();
select (public.service_set_entitlement(:'B', 'pro', 'monthly', 'web', false, null, now() - interval '1 minute')).plan;
select pg_temp.as_db_owner();
select pg_temp.ok(not private.is_pro(:'B'), 'off: an ended paid plan is Free');

-- A missing switch row reads as off (never gives Pro away by accident), and flipping puts it back.
delete from private.app_switches where name = 'pro_for_everyone';
select pg_temp.ok(not public.pro_for_everyone() and not private.is_pro(:'A'), 'a missing switch row reads as off');
select pg_temp.as_service();
select public.service_set_pro_for_everyone(true);
select pg_temp.as_db_owner();
select pg_temp.ok(public.pro_for_everyone() and private.is_pro(:'A') and private.is_pro(:'B'), 'turning it back on makes everyone Pro again');
select pg_temp.act_as(:'B');
select pg_temp.ok((select avatar_path = :'A' || '/me.jpg' from public.profile_cards where id = :'A'), 'on again: the picture shows on the card');

select pg_temp.as_db_owner();
rollback;
