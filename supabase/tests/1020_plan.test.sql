-- Accounts: the plan is written only by the server; nobody can make themselves Pro; paid periods open and close
-- (GYM-42.2, GYM-75.1, GYM-94.2, GYM-117, GYM-151). Rolls back at the end.
\set ON_ERROR_STOP 1
-- GYM-289.1: this test is about the Free plan, so it runs with the Pro-for-everyone switch off (the test rolls back).
select public.service_set_pro_for_everyone(false);
\set A 'a2000000-0000-0000-0000-000000000001'
\set B 'a2000000-0000-0000-0000-000000000002'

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
select pg_temp.act_as(:'A'); select public.create_profile('Ann') is not null;
select pg_temp.act_as(:'B'); select public.create_profile('Ben') is not null;

-- A tries every way to make themselves Pro.
select pg_temp.act_as(:'A');
select pg_temp.fails(format('update public.entitlements set plan = %L where user_id = %L', 'pro', :'A'), 'cannot update own plan to Pro');
select pg_temp.fails(format('update public.entitlements set will_renew = true where user_id = %L', :'A'), 'cannot change any plan field');
select pg_temp.fails(format('delete from public.entitlements where user_id = %L', :'A'), 'cannot delete own plan row');
select pg_temp.fails(format('insert into public.entitlements (user_id, plan, pro_since) values (%L, %L, now())', :'A', 'pro'), 'cannot insert a plan row');
select pg_temp.fails(format('select public.service_set_entitlement(%L, %L)', :'A', 'pro'), 'cannot call the service plan function', null);
select pg_temp.fails(format('insert into public.pro_periods (user_id, started_at) values (%L, now())', :'A'), 'cannot add a paid period');
select pg_temp.fails('select * from public.pro_periods', 'cannot read paid periods');
select pg_temp.fails('select * from public.billing_events', 'cannot read billing events');
select pg_temp.fails(format('insert into public.billing_events (id, user_id, kind, payload) values (%L, %L, %L, %L)', 'e1', :'A', 'INITIAL_PURCHASE', '{}'), 'cannot fake a billing event');
select pg_temp.fails('select * from public.pro_end_notices', 'cannot read end notices');
select pg_temp.fails(format('update public.plan_features set needs_pro = false where feature = %L', 'stats'), 'cannot unlock a feature for everyone');
select pg_temp.as_db_owner();
select pg_temp.ok((select plan = 'free' from public.entitlements where user_id = :'A'), 'A is still Free after every attempt');
select pg_temp.ok((select count(*) = 0 from public.pro_periods where user_id = :'A'), 'no paid period was added');
select pg_temp.ok((select bool_and(needs_pro) from public.plan_features), 'every Pro feature still needs Pro');

-- Free: the six Pro features are locked, the list is readable.
select pg_temp.act_as(:'A');
select pg_temp.ok((select count(*) = 6 from public.plan_features), 'six Pro features listed');
select pg_temp.ok(not public.has_feature('stats') and not public.has_feature('ai_coach') and not public.has_feature('custom_tag'), 'Free: Pro features locked');
select pg_temp.ok(not public.has_feature('no_such_feature'), 'unknown features refused');

-- The service makes A Pro: a paid period opens.
select pg_temp.as_service();
select (public.service_set_entitlement(:'A', 'pro', 'monthly', 'app_store', true, now() + interval '1 month', null, false, now() - interval '1 hour')).plan;
select pg_temp.ok((select count(*) = 1 and bool_and(ended_at is null) from public.pro_periods where user_id = :'A'), 'Pro opens one paid period');
select pg_temp.act_as(:'A');
select pg_temp.ok((select plan = 'pro' and billing_period = 'monthly' and store = 'app_store' and will_renew and renews_at is not null
                   from public.entitlements where user_id = :'A'), 'A reads own Pro plan, period, store and renewal');
select pg_temp.ok(public.has_feature('stats') and public.has_feature('leaderboards') and public.has_feature('ai_coach'), 'Pro: features open');
-- B cannot read A's plan.
select pg_temp.act_as(:'B');
select pg_temp.ok((select count(*) = 0 from public.entitlements where user_id = :'A'), 'B cannot read A''s plan');
select pg_temp.ok(not public.has_feature('stats'), 'B is still locked');

-- A repeated Pro message (renewal) keeps the same period; a switch to yearly updates it.
select pg_temp.as_service();
select (public.service_set_entitlement(:'A', 'pro', 'yearly', 'app_store', true, now() + interval '1 year')).plan;
select pg_temp.ok((select count(*) = 1 and bool_and(billing_period = 'yearly') from public.pro_periods where user_id = :'A'), 'renewal keeps one open period');

-- Cancel: Pro runs to the end of the paid period (GYM-117).
select (public.service_set_entitlement(:'A', 'pro', 'yearly', 'app_store', false, null, now() + interval '9 days')).plan;
select pg_temp.act_as(:'A');
select pg_temp.ok((select plan = 'pro' and not will_renew and ends_at > now() from public.entitlements where user_id = :'A'), 'cancelled Pro stays Pro with an end date');
select pg_temp.ok(public.has_feature('stats'), 'cancelled Pro keeps features until the end');

-- The end comes: the service sets Free, the period closes, nothing else is lost.
select pg_temp.as_service();
select (public.service_set_entitlement(:'A', 'free')).plan;
select pg_temp.ok((select count(*) = 1 and bool_and(ended_at is not null) from public.pro_periods where user_id = :'A'), 'going Free closes the period');
select pg_temp.ok((select billing_period is null and pro_since is null from public.entitlements where user_id = :'A'), 'Free has no period fields');
select pg_temp.ok((select count(*) = 1 from public.profiles where id = :'A'), 'going Free deletes nothing');

-- A failed payment turns Pro off at once and marks the problem; paying again opens a second period.
select (public.service_set_entitlement(:'A', 'pro', 'monthly', 'play_store', true, now() + interval '1 month')).plan;
select (public.service_set_entitlement(:'A', 'free', null, 'play_store', false, null, null, true)).plan;
select pg_temp.ok((select plan = 'free' and payment_problem from public.entitlements where user_id = :'A'), 'failed payment: Free with the problem flag');
select (public.service_set_entitlement(:'A', 'pro', 'monthly', 'play_store', true, now() + interval '1 month')).plan;
select pg_temp.ok((select count(*) = 3 and count(*) filter (where ended_at is null) = 1 from public.pro_periods where user_id = :'A'),
  'each paid stretch is its own period, one open');
select pg_temp.ok((select not payment_problem from public.entitlements where user_id = :'A'), 'paying clears the problem flag');
select pg_temp.fails(format('select public.service_set_entitlement(%L, %L)', :'A', 'platinum'), 'unknown plan refused', 'bad_plan');
select pg_temp.fails(format('insert into public.pro_periods (user_id, started_at) values (%L, now())', :'A'), 'database refuses two open periods');

-- Billing events are kept once per RevenueCat id.
insert into public.billing_events (id, user_id, kind, payload) values ('evt_1', :'A', 'RENEWAL', '{"x":1}');
insert into public.billing_events (id, user_id, kind, payload) values ('evt_1', :'A', 'RENEWAL', '{"x":1}') on conflict (id) do nothing;
select pg_temp.ok((select count(*) = 1 from public.billing_events where id = 'evt_1'), 'a repeated webhook is stored once');

select pg_temp.as_db_owner();
rollback;
