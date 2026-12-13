-- Training stream: an edited set is judged again by the 20 lb hold (GYM-21, GYM-149, validation finding F4 of batch 3).
-- Ryan decided on 2026-12-12 (chat): edited or added past workouts DO count on the leaderboards, and the 20 lb hold
-- still applies (any lift more than 20 lb over the person's previous best is held until reviewed).
--
-- The problem this fixes: an edit rewrites the same set_logs row. The worker's stamp job (services/crates/worker,
-- jobs/stamp.rs) only judges rows whose logged_on_pro is still null, and nothing cleared it on an update, so editing
-- a 135 lb set to 400 lb counted with no hold.
--
-- What changes, in plain words:
-- * A trigger on set_logs: when a row that was already judged (logged_on_pro is not null) changes its weight, unit,
--   reps or warm-up mark, it clears logged_on_pro. The next stamp job run (or the ranks job, which stamps first)
--   then judges it again like a new set, and now also writes held_for_review from scratch (so an edit that lowers a
--   weight can lift the hold) and refreshes the lift_reviews row.
-- * set_logs.rejudge_floor_lb: the best weight (in lb) the person had on this very set before the edit, as long as
--   that earlier value counted (not held, not a warm-up). The worker treats it as part of the "previous best" when it
--   judges the edited set, so editing the only 135 lb bench set of someone's history up to 400 lb is held, while
--   editing it to 150 is not. It is kept by the server only: the trigger copies it from the old row on every update
--   and empties it on insert, so the app can never write it.
-- * Nothing else changes: a new row, and an update that does not touch weight, unit, reps or warm-up, behave as
--   before (the stamp and any approved review stay).
--
-- Trigger order: Postgres fires triggers of one event by name. set_logs_guard (2010) runs first and still refuses an
-- app write to logged_on_pro or held_for_review; this one is named so it runs after the guard and before
-- set_logs_touch, so clearing the stamp is not mistaken for an app write.
--
-- Row level security does not change (own rows only, as in 2010). The new column sits on a table whose table-wide
-- grants already cover it; the app may read it (it is the person's own row) but any value it writes is replaced.
-- Not done here: moving logged_at alone does not re-judge (no lift changed); sets after an edited set are not
-- judged again when an earlier set changes.

alter table public.set_logs
  add column if not exists rejudge_floor_lb numeric check (rejudge_floor_lb is null or rejudge_floor_lb >= 0);

comment on column public.set_logs.rejudge_floor_lb is
  'Server only. Best weight in lb this set had before an edit that counted (not held, not a warm-up). The 20 lb hold counts it as part of the previous best when the edited set is judged again.';

create or replace function public.training_rejudge_set_logs() returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    new.rejudge_floor_lb := null;
    return new;
  end if;
  -- Server only: whatever the statement sent, the old value stays unless the rule below moves it.
  new.rejudge_floor_lb := old.rejudge_floor_lb;
  if old.logged_on_pro is not null
     and (new.weight is distinct from old.weight or new.unit is distinct from old.unit
          or new.reps is distinct from old.reps or new.warm_up is distinct from old.warm_up) then
    -- The value being replaced counted as the person's best only if it was not held and not a warm-up.
    if not old.held_for_review and not old.warm_up then
      new.rejudge_floor_lb := greatest(
        old.rejudge_floor_lb,
        case when old.unit = 'lb' then old.weight else old.weight / 0.45359237 end);
    end if;
    -- Judge it again like a new set (stamp job, GYM-151).
    new.logged_on_pro := null;
  end if;
  return new;
end $$;

revoke all on function public.training_rejudge_set_logs() from public, anon, authenticated;

create trigger set_logs_rejudge before insert or update on public.set_logs
  for each row execute function public.training_rejudge_set_logs();
