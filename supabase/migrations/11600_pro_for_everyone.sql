-- GYM-289.1 (server): everyone counts as Pro on the server while one switch is on (Ryan, 2026-12-11 and 2026-12-12:
-- "everyone gets every feature free while the app grows"; the paid plan stays behind its switch and is not deleted).
-- This is the server twin of the app's PRO_FOR_EVERYONE in gymbro/src/plan/everyone-pro.ts.
--
-- Every Pro check on the server already goes through private.is_pro (has_feature, social_is_pro for the leaderboard,
-- coach cap and progress photo comparison, the avatars bucket, choosing your number, ad_status, profile cards, the
-- leaderboard refresh job). So the switch lives in exactly one place: private.is_pro.
--   * Switch on:  every account (a person with a profile) is Pro. No other check changes.
--   * Switch off: private.is_pro answers exactly as before, from the plan row (now private.has_paid_pro).
-- Nothing is deleted. The Free plan rows, entitlements, pro_periods, plan_features and the billing functions
-- (service_set_entitlement and the rest) are untouched, so paid plans keep being recorded while the switch is on.
--
-- To turn it off later (Ryan only): select public.service_set_pro_for_everyone(false);  (service role only).
-- Row level security in plain words for the new table: only the service reads or writes it; the app reads the
-- answer through public.pro_for_everyone().

create table private.app_switches (
  name text primary key,
  enabled boolean not null,
  note text not null,
  updated_at timestamptz not null default now()
);
alter table private.app_switches enable row level security;
revoke all on private.app_switches from public, anon, authenticated;
grant select, update on private.app_switches to service_role;

insert into private.app_switches (name, enabled, note) values
  ('pro_for_everyone', true,
   'On: every account counts as Pro on the server. Off: the plan row decides, as before. Matches PRO_FOR_EVERYONE in the app (GYM-289).')
on conflict (name) do nothing;

-- Is the switch on? A missing row reads as off, so a mistake never gives Pro away by accident.
create or replace function public.pro_for_everyone() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce((select s.enabled from private.app_switches s where s.name = 'pro_for_everyone'), false)
$$;
revoke execute on function public.pro_for_everyone() from public, anon;
grant execute on function public.pro_for_everyone() to authenticated, service_role;

-- The real plan, ignoring the switch: Pro now means the plan is pro and its end time, if any, has not passed.
-- This is the old private.is_pro, unchanged. For the server only; nothing outside this file needs it yet.
create or replace function private.has_paid_pro(uid uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce((
    select e.plan = 'pro' and (e.ends_at is null or e.ends_at > now())
    from public.entitlements e where e.user_id = uid
  ), false)
$$;
revoke execute on function private.has_paid_pro(uuid) from public, anon, authenticated;
grant execute on function private.has_paid_pro(uuid) to service_role;

-- Pro now. Same name, arguments and grants as 1020. Switch on: any account with a profile is Pro.
create or replace function private.is_pro(uid uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select case
    when uid is null then false
    when public.pro_for_everyone() then exists (select 1 from public.profiles p where p.id = uid)
    else private.has_paid_pro(uid)
  end
$$;

-- The one way to flip the switch, for the Rust service or Ryan from the SQL editor. Returns the new setting.
-- Profile cards show a profile picture only for Pro, so every card is rewritten after a flip.
create or replace function public.service_set_pro_for_everyone(turn_on boolean) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  if turn_on is null then
    raise exception 'Say on or off' using hint = 'bad_switch';
  end if;
  update private.app_switches set enabled = turn_on, updated_at = now() where name = 'pro_for_everyone';
  if not found then
    insert into private.app_switches (name, enabled, note)
    values ('pro_for_everyone', turn_on, 'On: every account counts as Pro on the server. Off: the plan row decides.');
  end if;
  perform private.refresh_profile_card(p.id) from public.profiles p;
  return turn_on;
end $$;
revoke execute on function public.service_set_pro_for_everyone(boolean) from public, anon, authenticated;
grant execute on function public.service_set_pro_for_everyone(boolean) to service_role;

-- The switch starts on, so rewrite the profile cards now (a picture shows for everyone who has one).
select private.refresh_profile_card(p.id) from public.profiles p;
