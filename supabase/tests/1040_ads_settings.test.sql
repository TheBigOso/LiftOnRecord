-- Accounts: the once-a-day ad record, workout settings, notification settings and push tokens
-- (GYM-74.1, GYM-111, GYM-38.3, GYM-180, GYM-183). Rolls back at the end.
\set ON_ERROR_STOP 1
-- GYM-289.1: this test is about the Free plan, so it runs with the Pro-for-everyone switch off (the test rolls back).
select public.service_set_pro_for_everyone(false);
\set A 'a4000000-0000-0000-0000-000000000001'
\set B 'a4000000-0000-0000-0000-000000000002'

create function pg_temp.ok(c boolean, label text) returns void language plpgsql as $$
begin if c is not true then raise exception 'FAILED: %', label; end if; end $$;
create function pg_temp.fails(stmt text, label text, want_hint text default null) returns void language plpgsql as $$
declare h text; m text;
begin
  begin execute stmt;
  exception when others then
    get stacked diagnostics h = pg_exception_hint, m = message_text;
    if want_hint is not null and coalesce(h, '') <> want_hint then
      raise exception 'FAILED: % (wrong error: %, hint %)', label, m, h;
    end if;
    return;
  end;
  raise exception 'FAILED: % (no error)', label;
end $$;
create function pg_temp.act_as(uid uuid, aal text default 'aal1') returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', json_build_object('sub', uid, 'role', 'authenticated', 'aal', aal)::text, true);
  execute 'set local role authenticated';
end $$;
create function pg_temp.as_db_owner() returns void language plpgsql as $$
begin perform set_config('request.jwt.claims', '', true); execute 'reset role'; end $$;
create function pg_temp.as_service() returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', json_build_object('role', 'service_role')::text, true);
  execute 'set local role service_role';
end $$;

insert into auth.users (id, email) values (:'A', 'a@test.local'), (:'B', 'b@test.local');
select pg_temp.act_as(:'A'); select public.create_profile('Ann', 'Pacific/Kiritimati') is not null;
select pg_temp.act_as(:'B'); select public.create_profile('Ben', 'Pacific/Pago_Pago') is not null;

-- ---------- Ads ----------
-- A brand new person's whole first day: no video ad, no banners (GYM-111).
select pg_temp.act_as(:'A');
select pg_temp.ok((select not show_video_ad and not show_banners and not is_pro from public.ad_status()), 'first day: no ads at all');
select pg_temp.ok((select today = (now() at time zone 'Pacific/Kiritimati')::date from public.ad_status()), 'today is counted in the person''s time zone');
select pg_temp.as_db_owner();
select pg_temp.ok(private.today_for(:'A') - private.today_for(:'B') between 1 and 2, 'UTC+14 and UTC-11 are on different days');

-- Two days later (the profile is older and the first-day record is yesterday's or older).
update public.profiles set created_at = now() - interval '2 days' where id in (:'A', :'B');
update public.ad_views set day = day - 2 where user_id in (:'A', :'B');
select pg_temp.act_as(:'A');
select pg_temp.ok((select show_video_ad and show_banners from public.ad_status()), 'a returning Free person gets today''s ad and banners');
select pg_temp.ok(public.record_ad_shown() = private.today_for(:'A'), 'the ad is recorded for today');
select pg_temp.ok(public.record_ad_shown() is not null, 'recording twice is harmless');
select pg_temp.ok((select not show_video_ad and show_banners from public.ad_status()), 'after the ad: no second ad today, banners stay');
select pg_temp.fails($$select public.record_ad_shown('first_day')$$, 'the app cannot claim a first day', 'bad_reason');

-- Direct writes: only own row, only today, only shown or go_pro; never changed or removed.
select pg_temp.act_as(:'B');
select pg_temp.fails(format('insert into public.ad_views (user_id, day) values (%L, %L)', :'B', (now() at time zone 'Pacific/Pago_Pago')::date + 1), 'cannot record a future day');
select pg_temp.fails(format('insert into public.ad_views (user_id, day) values (%L, %L)', :'A', (now() at time zone 'Pacific/Kiritimati')::date + 1), 'cannot record a day for someone else');
select pg_temp.fails(format('insert into public.ad_views (user_id, day, reason) values (%L, %L, %L)', :'B', (now() at time zone 'Pacific/Pago_Pago')::date, 'first_day'), 'cannot record a first day');
insert into public.ad_views (user_id, day, reason) values (:'B', (now() at time zone 'Pacific/Pago_Pago')::date, 'go_pro');
select pg_temp.ok((select not show_video_ad from public.ad_status()), 'Go Pro tap counts as today''s ad (GYM-112)');
select pg_temp.fails(format('update public.ad_views set day = day + 1 where user_id = %L', :'B'), 'cannot move an ad day');
select pg_temp.fails(format('delete from public.ad_views where user_id = %L', :'B'), 'cannot delete an ad day');
select pg_temp.ok((select count(*) = 0 from public.ad_views where user_id = :'A'), 'B cannot read A''s ad days');

-- Pro: never any ad (GYM-74).
select pg_temp.as_db_owner();
delete from public.ad_views where user_id = :'B';
select pg_temp.as_service();
select (public.service_set_entitlement(:'B', 'pro', 'monthly', 'web', true, now() + interval '1 month')).plan;
select pg_temp.act_as(:'B');
select pg_temp.ok((select not show_video_ad and not show_banners and is_pro from public.ad_status()), 'Pro sees no ads and the call says Pro');

-- ---------- Workout settings ----------
select pg_temp.act_as(:'A');
select pg_temp.ok(public.style_reps('pyramid') = '{10,8,6,4,2}' and public.style_reps('reverse_pyramid') = '{2,4,6,8,10}'
  and public.style_reps('five_by_five') = '{5,5,5,5,5}' and public.style_reps('straight') = '{10,10,10,10}'
  and public.style_reps('drop') = '{10,10,10}' and public.style_reps('super') = '{10,10,10}', 'each style''s numbers (GYM-180)');
select pg_temp.ok((select goal = 'strength' and style = 'pyramid' and standard_sets = 5 and standard_reps = 10
                   from public.save_workout_settings('strength', 'pyramid')), 'a new style fills the standard sets and reps');
update public.workout_settings set standard_reps = 12, units = 'kg' where user_id = :'A';
select pg_temp.ok((select goal = 'hiit' and standard_sets = 5 and standard_reps = 12
                   from public.save_workout_settings('hiit', 'pyramid')), 'saving the same style keeps a standard changed by hand');
select pg_temp.ok((select standard_sets = 5 and standard_reps = 5 and units = 'kg'
                   from public.save_workout_settings('hiit', 'five_by_five')), 'changing the style rewrites the standard, units stay');
select pg_temp.fails($$select public.save_workout_settings('cardio', 'straight')$$, 'unknown goal refused');
select pg_temp.fails($$select public.save_workout_settings('strength', 'bro_split')$$, 'removed day-type style refused', 'bad_style');
select pg_temp.fails(format('update public.workout_settings set standard_sets = 11 where user_id = %L', :'A'), 'more than 10 sets refused');
select pg_temp.fails(format('update public.workout_settings set standard_reps = 101 where user_id = %L', :'A'), 'more than 100 reps refused');
select pg_temp.fails(format('update public.workout_settings set standard_reps = 0 where user_id = %L', :'A'), 'zero reps refused');
select pg_temp.fails(format('update public.workout_settings set units = %L where user_id = %L', 'stone', :'A'), 'unknown unit refused');
select pg_temp.fails(format('update public.workout_settings set user_id = %L where user_id = %L', :'B', :'A'), 'cannot hand settings to someone else');
select pg_temp.fails(format('insert into public.workout_settings (user_id) values (%L)', :'B'), 'cannot make settings for someone else');
select pg_temp.act_as(:'B');
update public.workout_settings set goal = 'endurance' where user_id = :'A';
select pg_temp.ok((select count(*) = 0 from public.workout_settings where user_id = :'A'), 'B cannot read A''s settings');
select pg_temp.as_db_owner();
select pg_temp.ok((select goal = 'hiit' from public.workout_settings where user_id = :'A'), 'B could not change A''s settings');

-- ---------- Notification settings ----------
select pg_temp.act_as(:'A');
update public.notification_prefs set friend_record = false where user_id = :'A';
select pg_temp.ok((select not friend_record and comment_replies from public.notification_prefs where user_id = :'A'), 'owner turns one notice off');
select pg_temp.fails(format('update public.notification_prefs set user_id = %L where user_id = %L', :'B', :'A'), 'cannot hand notices to someone else');
select pg_temp.act_as(:'B');
update public.notification_prefs set comment_replies = false where user_id = :'A';
select pg_temp.as_db_owner();
select pg_temp.ok((select comment_replies from public.notification_prefs where user_id = :'A'), 'B could not change A''s notices');

-- ---------- Push tokens ----------
select pg_temp.act_as(:'A');
select public.register_push_token('ExponentPushToken[shared-phone]', 'android');
select pg_temp.ok((select count(*) = 1 from public.push_tokens), 'A saved a token');
select pg_temp.fails(format('insert into public.push_tokens (token, user_id, platform) values (%L, %L, %L)', 'x', :'A', 'ios'), 'no direct token inserts');
select pg_temp.fails($$select public.register_push_token('t2', 'blackberry')$$, 'unknown platform refused');
select pg_temp.act_as(:'B');
select pg_temp.ok((select count(*) = 0 from public.push_tokens), 'B cannot read A''s token');
select public.register_push_token('ExponentPushToken[shared-phone]', 'android');
select pg_temp.ok((select count(*) = 1 from public.push_tokens), 'signing in as B on the same phone moves the token to B');
select pg_temp.act_as(:'A');
select pg_temp.ok((select count(*) = 0 from public.push_tokens), 'A no longer has the token');
delete from public.push_tokens where token = 'ExponentPushToken[shared-phone]';
select pg_temp.as_db_owner();
select pg_temp.ok((select user_id = :'B' from public.push_tokens where token = 'ExponentPushToken[shared-phone]'), 'A could not delete B''s token');

rollback;
