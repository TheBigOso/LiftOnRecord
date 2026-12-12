-- Accounts: changing the name, choosing the number on Pro, the 30 day limit, and the Pro-only picture
-- (GYM-11.6, GYM-94, GYM-169, GYM-170, GYM-197). Rolls back at the end.
\set ON_ERROR_STOP 1
-- GYM-289.1: this test is about the Free plan, so it runs with the Pro-for-everyone switch off (the test rolls back).
select public.service_set_pro_for_everyone(false);
\set A 'a1000000-0000-0000-0000-000000000001'
\set B 'a1000000-0000-0000-0000-000000000002'
\set C 'a1000000-0000-0000-0000-000000000003'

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

insert into auth.users (id, email) values (:'A', 'a@test.local'), (:'B', 'b@test.local'), (:'C', 'c@test.local');
select pg_temp.act_as(:'A'); select public.create_profile('Sam') is not null;
select pg_temp.act_as(:'B'); select public.create_profile('Bo') is not null;
select pg_temp.act_as(:'C'); select public.create_profile('Chris') is not null;
select pg_temp.as_db_owner();
-- Fixed numbers so the clash cases are certain: A is Sam#42, B is Bo#42, C is Alex#42.
update public.profiles set tag_number = 42 where id = :'A';
update public.profiles set tag_number = 42 where id = :'B';
update public.profiles set profile_name = 'Alex', tag_number = 42 where id = :'C';

-- A Free person renames into a free pair: the number stays.
select pg_temp.act_as(:'A');
select pg_temp.ok((select tag_number = 42 and not tag_changed from public.change_profile_name('Samuel')),
  'Free rename into a free pair keeps the number');
select pg_temp.ok((select name_changed_at is not null from public.profiles where id = :'A'), 'rename starts the 30 day limit');
select pg_temp.fails($$select * from public.change_profile_name('Sammy')$$, 'second rename inside 30 days refused', 'too_soon');
select pg_temp.fails($$select * from public.change_profile_name('Admin')$$, 'rename to a reserved name refused', 'bad_name');

-- 31 days later A (Free) renames into a taken pair: the app gives a new free number (GYM-169).
select pg_temp.as_db_owner();
update public.profiles set name_changed_at = now() - interval '31 days' where id = :'A';
select pg_temp.act_as(:'A');
select pg_temp.ok((select tag_changed and tag_number <> 42 from public.change_profile_name('alex')),
  'Free rename into a taken pair (ignoring capitals) gets a new number');
select pg_temp.ok((select profile_name = 'alex' and tag_number <> 42 and not tag_chosen from public.profiles where id = :'A'),
  'new name and new number saved together');

-- A Free person cannot pick a number at all.
select pg_temp.fails($$select public.choose_tag(1234)$$, 'Free cannot choose a number', 'needs_pro');
select pg_temp.fails($$select * from public.change_profile_name('Sam', 1234)$$, 'Free cannot pick a number on rename', 'needs_pro');

-- B goes Pro (only the service can do that). The first number choice after buying Pro skips the 30 day limit.
select pg_temp.as_service();
select (public.service_set_entitlement(:'B', 'pro', 'monthly', 'app_store', true, now() + interval '1 month')).plan;
select pg_temp.act_as(:'B');
select pg_temp.fails($$select * from public.change_profile_name('Alex')$$, 'Pro rename into a held pair is asked to pick another number', 'tag_taken');
select pg_temp.ok((select profile_name = 'Bo' and tag_number = 42 from public.profiles where id = :'B'), 'nothing saved on a refused rename');
select pg_temp.fails($$select * from public.change_profile_name('ALEX', 42)$$, 'Pro picking a held pair is refused', 'tag_taken');
select pg_temp.ok((select tag_number = 4321 and profile_name = 'Alex' from public.change_profile_name('Alex', 4321)),
  'Pro picks a free number with the new name');
select pg_temp.ok((select tag_chosen from public.profiles where id = :'B'), 'a picked number is marked as chosen');

-- choose_tag: a held pair is refused, a free one saves once, then the 30 day limit applies.
select pg_temp.as_db_owner();
update public.profiles set name_changed_at = now() - interval '31 days', free_tag_choice = false where id = :'B';
select pg_temp.act_as(:'B');
select pg_temp.fails($$select public.choose_tag(42)$$, 'choose_tag refuses a held pair (Alex#42 is C''s)', 'tag_taken');
select pg_temp.fails($$select public.choose_tag(0)$$, 'choose_tag refuses 0', 'bad_tag');
select pg_temp.ok((public.choose_tag(7777)).tag_number = 7777, 'Pro chooses a free number');
select pg_temp.fails($$select public.choose_tag(7778)$$, 'second choice inside 30 days refused', 'too_soon');

-- B goes back to Free: the chosen number stays for good (GYM-94, GYM-197).
select pg_temp.as_service();
select (public.service_set_entitlement(:'B', 'free')).plan;
select pg_temp.act_as(:'B');
select pg_temp.ok((select profile_name = 'Alex' and tag_number = 7777 and tag_chosen from public.profiles where id = :'B'),
  'number chosen on Pro kept on Free');
select pg_temp.act_as(:'C');
select pg_temp.ok(not public.tag_available('alex', 7777), 'another Alex is told 7777 is taken while B is on Free');
select pg_temp.ok((select tag_number = 7777 from public.profile_cards where id = :'B'), 'others still see Alex#7777');

-- Buying Pro again gives one more number choice free of the limit.
select pg_temp.as_service();
select (public.service_set_entitlement(:'B', 'pro', 'yearly', 'web', true, now() + interval '1 year')).plan;
select pg_temp.act_as(:'B');
select pg_temp.ok((select free_tag_choice from public.profiles where id = :'B'), 'Pro again gives a free number choice');
select pg_temp.ok((public.choose_tag(8888)).tag_number = 8888, 'the free choice works inside 30 days');
select pg_temp.ok((select not free_tag_choice from public.profiles where id = :'B'), 'the free choice is used up');

-- Picture: Pro only to set, kept on Free, shown to others only while Pro (GYM-94).
select pg_temp.fails(format('select public.set_avatar(%L)', :'A' || '/me.jpg'), 'picture outside own folder refused', 'bad_path');
select pg_temp.fails(format('select public.set_avatar(%L)', :'B' || '/../x.jpg'), 'path climbing out of the folder refused', 'bad_path');
select public.set_avatar(:'B' || '/me.jpg');
select pg_temp.act_as(:'C');
select pg_temp.ok((select avatar_path = :'B' || '/me.jpg' from public.profile_cards where id = :'B'), 'others see a Pro person''s picture');
select pg_temp.fails(format('select public.set_avatar(%L)', :'C' || '/me.jpg'), 'Free cannot upload a picture', 'needs_pro');
select pg_temp.as_service();
select (public.service_set_entitlement(:'B', 'free')).plan;
select pg_temp.act_as(:'C');
select pg_temp.ok((select avatar_path is null from public.profile_cards where id = :'B'), 'on Free others see no picture');
select pg_temp.act_as(:'B');
select pg_temp.ok((select avatar_path = :'B' || '/me.jpg' from public.profiles where id = :'B'), 'the picture is kept on file on Free');
select pg_temp.as_service();
select (public.service_set_entitlement(:'B', 'pro', 'monthly', 'web', true, now() + interval '1 month')).plan;
select pg_temp.act_as(:'C');
select pg_temp.ok((select avatar_path = :'B' || '/me.jpg' from public.profile_cards where id = :'B'), 'Pro again shows the old picture with no new upload');
select pg_temp.act_as(:'B');
select public.remove_avatar();
select pg_temp.ok((select avatar_path is null from public.profile_cards where id = :'B'), 'removing the picture clears the card');

-- A Pro whose end time has passed counts as Free even before the worker runs.
select pg_temp.as_service();
select (public.service_set_entitlement(:'C', 'pro', 'monthly', 'web', false, null, now() - interval '1 minute')).plan;
select pg_temp.act_as(:'C');
select pg_temp.fails(format('select public.set_avatar(%L)', :'C' || '/me.jpg'), 'ended Pro cannot upload', 'needs_pro');

select pg_temp.as_db_owner();
rollback;
