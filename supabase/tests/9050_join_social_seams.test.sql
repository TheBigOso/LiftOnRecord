-- Server wave 1 joining: the social stream's seams use the accounts stream's real facts (9050). Pro comes only from
-- service_set_entitlement (private.is_pro), developer status only from the owner's grant (private.is_developer),
-- the app team is the owner, and the coach cap and developer tickets follow them. Rolls back at the end.
\set ON_ERROR_STOP 1
-- GYM-289.1: this test is about the Free plan, so it runs with the Pro-for-everyone switch off (the test rolls back).
select public.service_set_pro_for_everyone(false);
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
create function pg_temp.as_anon() returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', json_build_object('role', 'anon')::text, true);
  execute 'set local role anon';
end $$;
\set O 'b9050000-0000-0000-0000-00000000000f'
\set P 'b9050000-0000-0000-0000-000000000001'
\set F 'b9050000-0000-0000-0000-000000000002'

-- The seams call the accounts functions directly (no look-up by name, no quiet fallback).
select pg_temp.ok((select bool_and(pg_get_functiondef(p.oid) not like '%to_regprocedure%' and pg_get_functiondef(p.oid) not like '%to_regclass%')
                     from pg_proc p join pg_namespace n on n.oid = p.pronamespace
                    where n.nspname = 'public' and p.proname in ('social_is_pro', 'social_is_developer', 'social_app_team_ids', 'social_register_account_data')),
  'seams no longer look the accounts stream up by name');
select pg_temp.ok((select pg_get_functiondef('public.social_is_pro(uuid)'::regprocedure) like '%private.is_pro(%'), 'social_is_pro calls private.is_pro');
select pg_temp.ok((select pg_get_functiondef('public.social_is_developer(uuid)'::regprocedure) like '%private.is_developer(%'), 'social_is_developer calls private.is_developer');
select pg_temp.ok(to_regprocedure('private.is_pro(uuid)') is not null and to_regprocedure('private.is_developer(uuid)') is not null,
  'the accounts functions resolve');

insert into auth.users (id, email) values (:'O', 'o@t9050.local'), (:'P', 'p@t9050.local'), (:'F', 'f@t9050.local');
select pg_temp.act_as(:'O'); select public.create_profile('Seamowner') is not null;
select pg_temp.act_as(:'P'); select public.create_profile('Seampro') is not null;
select pg_temp.act_as(:'F'); select public.create_profile('Seamfree') is not null;

-- ---------- Pro ----------
select pg_temp.as_service();
select pg_temp.ok(not public.social_is_pro(:'P'), 'a new account is Free');
select pg_temp.fails(format('select public.coach_take_message(%L, current_date)', :'P'), 'Free gets no coach messages');
select (public.service_set_entitlement(:'P', 'pro', 'monthly', 'web', true, now() + interval '30 days', null)).plan;
select pg_temp.ok(public.social_is_pro(:'P') and private.is_pro(:'P'), 'Pro from the plan function is Pro to the social stream');
select pg_temp.ok(public.coach_take_message(:'P', current_date) = 29, 'Pro gets the 30 a day coach cap');
select pg_temp.ok(not public.social_is_pro(:'F'), 'another account stays Free');
select pg_temp.act_as(:'P');
select pg_temp.ok(public.social_i_am_pro(), 'the Pro person sees themselves as Pro');
select pg_temp.act_as(:'F');
select pg_temp.ok(not public.social_i_am_pro(), 'the Free person does not');
-- Pro that ended is Free again.
select pg_temp.as_service();
select (public.service_set_entitlement(:'P', 'pro', 'monthly', 'web', false, null, now() - interval '1 minute')).plan;
select pg_temp.ok(not public.social_is_pro(:'P'), 'Pro that ended is Free to the social stream');
-- Nobody signed in can ask about someone else.
select pg_temp.act_as(:'F');
select pg_temp.fails(format('select public.social_is_pro(%L)', :'P'), 'a user cannot ask whether someone else is Pro');

-- ---------- Developer and app team ----------
select pg_temp.as_db_owner();
select set_config('app.owner_change', 'allow', true);
delete from public.account_roles where role = 'owner';
insert into public.account_roles (user_id, role) values (:'O', 'owner');
select set_config('app.owner_change', '', true);
select pg_temp.ok((select array_agg(x) = array[:'O'::uuid] from public.social_app_team_ids() x), 'the app team is the owner');
select pg_temp.ok(public.social_is_developer(:'O'), 'the owner counts as a developer');
select pg_temp.ok(not public.social_is_developer(:'F'), 'F is not a developer yet');
insert into public.friendships (requester_id, addressee_id, status, responded_at) values (:'O', :'F', 'accepted', now());
select pg_temp.act_as(:'O', 'aal2');
select (public.grant_developer(:'F')).role;
select pg_temp.as_service();
select pg_temp.ok(public.social_is_developer(:'F') and private.is_developer(:'F'), 'granted developer status reaches the social stream');
insert into public.dev_tickets (number, title) values ('GYM-99050', 'seam check');
select pg_temp.act_as(:'F');
select pg_temp.ok(public.social_i_am_developer(), 'F sees themselves as a developer');
select pg_temp.ok((select count(*) = 1 from public.dev_tickets where number = 'GYM-99050'), 'a developer can read tickets');
select pg_temp.act_as(:'P');
select pg_temp.ok(not public.social_i_am_developer(), 'P is not a developer');
select pg_temp.ok((select count(*) = 0 from public.dev_tickets), 'a non-developer reads no tickets');
select pg_temp.act_as(:'O', 'aal2');
select public.remove_developer(:'F');
select pg_temp.act_as(:'F');
select pg_temp.ok(not public.social_i_am_developer(), 'removed developer status reaches the social stream at once');
select pg_temp.ok((select count(*) = 0 from public.dev_tickets), 'and the tickets are closed to them again');

-- ---------- Delete account registration still works through the seam ----------
select pg_temp.as_db_owner();
create table public.zz_seam_check (user_id uuid not null references public.profiles (id) on delete restrict);
select public.social_register_account_data('public.zz_seam_check', 'user_id', 499);
select pg_temp.ok((select stream = 'social' from private.account_data where table_name = 'public.zz_seam_check'::regclass), 'seam registers a table for Delete account');

rollback;
