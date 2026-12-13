\set ON_ERROR_STOP 0
begin;
create function pg_temp.act_as(uid uuid) returns void language plpgsql as $$
begin perform set_config('request.jwt.claims', json_build_object('sub', uid, 'role','authenticated','aal','aal1')::text, true); execute 'set local role authenticated'; end $$;
create function pg_temp.svc() returns void language plpgsql as $$
begin perform set_config('request.jwt.claims', json_build_object('role','service_role')::text, true); execute 'set local role service_role'; end $$;
create function pg_temp.owner() returns void language plpgsql as $$
begin perform set_config('request.jwt.claims','',true); execute 'reset role'; end $$;
insert into auth.users(id,email) values ('c0000000-0000-0000-0000-000000000001','v1@t.local');
select pg_temp.act_as('c0000000-0000-0000-0000-000000000001'); select public.create_profile('Val','UTC') is not null as profile_made;
select pg_temp.owner();
\echo === Free account, switch state
select public.pro_for_everyone() as switch, (select plan from public.entitlements where user_id='c0000000-0000-0000-0000-000000000001') as plan_row;
select pg_temp.svc();
select private.is_pro('c0000000-0000-0000-0000-000000000001') as is_pro_on;
select private.is_pro(null) as null_id, private.is_pro('c0000000-0000-0000-0000-0000000000aa') as unknown_id;
select public.service_set_pro_for_everyone(null);
select public.service_set_pro_for_everyone(false);
select private.is_pro('c0000000-0000-0000-0000-000000000001') as is_pro_off;
select public.service_set_pro_for_everyone(true);
select pg_temp.act_as('c0000000-0000-0000-0000-000000000001');
\echo === signed-in person tries to flip / read the switch
select public.service_set_pro_for_everyone(false);
select * from private.app_switches;
select public.pro_for_everyone();
select pg_temp.owner();
select pg_temp.act_as('c0000000-0000-0000-0000-000000000001');
select public.has_feature('ai_coach') as coach_on, public.has_feature('leaderboards') as lb_on;
select pg_temp.svc(); select public.service_set_pro_for_everyone(false); 
select pg_temp.act_as('c0000000-0000-0000-0000-000000000001');
select public.has_feature('ai_coach') as coach_off, public.has_feature('leaderboards') as lb_off;
select pg_temp.owner();
select plan from public.entitlements where user_id='c0000000-0000-0000-0000-000000000001';
rollback;
