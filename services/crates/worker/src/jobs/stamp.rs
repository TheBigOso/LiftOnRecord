//! Pro stamping and lift holds (GYM-151, GYM-21.3, GYM-149).
//!
//! A checked set (`done`) counts on the leaderboard for others when it was lifted while its owner was
//! on Pro, judged by `logged_at` against `pro_periods` (started_at inclusive, ended_at exclusive, an
//! open period has ended_at null). A set logged offline and synced days later is still judged by when
//! it was lifted.
//!
//! New sets (logged_on_pro still null) are first checked with `public.lift_hold_reasons`; a set with
//! any reason gets `held_for_review` and a `lift_reviews` row, then its stamp, in one statement. A
//! warm-up set (`warm_up`, GYM-915) is never held and never counts as the previous best. Sets
//! already stamped are stamped again whenever a period changes (a refund or failed payment closes a
//! period early), for every person who has any period.
//!
//! An edited set is judged again (batch 3 finding F4, Ryan 2026-12-12: edited or added past workouts
//! count, and the 20 lb hold still applies). The trigger `set_logs_rejudge`
//! (supabase/migrations/11920) clears `logged_on_pro` when a stamped set changes its weight, unit,
//! reps or warm-up mark, so the set comes back here as if new. Judging it again starts from scratch:
//! `held_for_review` is set from the new reasons only (an edit that lowers a weight lifts the hold),
//! the `lift_reviews` row is rewritten (back to `held`, reviewer cleared) or, when it was still
//! `held` and no reason is left, removed, and the weight the set had before the edit counts as part
//! of the previous best (`rejudge_floor_lb`), so editing the only 135 lb set up to 400 lb is held.

use sqlx::PgPool;
use uuid::Uuid;

use super::{load_body_weights, JobError};

#[derive(Debug, Default, Clone, PartialEq, Eq)]
pub struct StampReport {
    pub new_sets: u64,
    pub held: u64,
    pub restamped_sets: u64,
    pub sessions: u64,
}

/// New sets checked per run; the rest wait for the next run.
const BATCH: i64 = 5000;

pub async fn run(pool: &PgPool) -> Result<StampReport, JobError> {
    let mut report = StampReport::default();
    let mut tx = pool.begin().await?;
    // One stamp at a time: the stamp job and the ranks job both stamp, and a slow run (or a second
    // worker machine) must not judge the same new sets twice at once.
    sqlx::query("select pg_advisory_xact_lock(hashtext('gym_worker_stamp'))")
        .execute(&mut *tx)
        .await?;
    load_body_weights(&mut tx).await?;

    let new_sets: Vec<Uuid> = sqlx::query_scalar(
        "select id from public.set_logs
          where done and logged_at is not null and logged_on_pro is null
          order by user_id, logged_at, id limit $1",
    )
    .bind(BATCH)
    .fetch_all(&mut *tx)
    .await?;

    // One set at a time, in the order they were lifted, so a held set never raises the previous best
    // for the sets after it.
    for id in new_sets {
        let held: bool = sqlx::query_scalar(NEW_SET)
            .bind(id)
            .fetch_one(&mut *tx)
            .await?;
        report.new_sets += 1;
        report.held += u64::from(held);
    }

    report.restamped_sets = sqlx::query(RESTAMP)
        .execute(&mut *tx)
        .await?
        .rows_affected();
    report.sessions = sqlx::query(SESSIONS)
        .execute(&mut *tx)
        .await?
        .rows_affected();
    tx.commit().await?;
    Ok(report)
}

/// Checks one new set, holds it when needed, stamps it. Returns whether it was held.
const NEW_SET: &str = "
with s as (
  select l.id, l.user_id, l.exercise_id, l.session_id, l.logged_at, l.reps, l.warm_up,
         public.training_convert(l.weight, l.unit, 'lb') as w_lb, l.rejudge_floor_lb as floor_lb
    from public.set_logs l where l.id = $1
), prev as (
  -- The best of the sets before it, and (for an edited set) what this very set was before the edit.
  select greatest(max(public.training_convert(p.weight, p.unit, 'lb')), (select floor_lb from s)) as best
    from public.set_logs p, s
   where p.user_id = s.user_id and p.exercise_id = s.exercise_id and p.id <> s.id
     and p.done and p.deleted_at is null and not p.held_for_review and not p.warm_up
     and p.logged_at < s.logged_at
), gap as (
  select extract(epoch from s.logged_at - max(p.logged_at)) as secs
    from public.set_logs p, s
   where p.user_id = s.user_id and p.session_id = s.session_id and p.id <> s.id
     and p.done and p.deleted_at is null and p.logged_at <= s.logged_at
   group by s.logged_at
), checked as (
  select s.*,
         case when s.warm_up then '{}'::text[]
              else public.lift_hold_reasons(s.w_lb, s.reps, prev.best, bw.lb, gap.secs, bw.change_7d_lb) end as reasons,
         exists (select 1 from public.pro_periods pp
                  where pp.user_id = s.user_id and s.logged_at >= pp.started_at
                    and (pp.ended_at is null or s.logged_at < pp.ended_at)) as on_pro
    from s cross join prev
    left join gap on true
    left join worker_body_weight bw on bw.user_id = s.user_id
), review as (
  insert into public.lift_reviews (set_log_id, user_id, exercise_id, reasons)
  select id, user_id, exercise_id, reasons from checked where cardinality(reasons) > 0
  -- Judged again after an edit: the old decision was about another lift.
  on conflict (set_log_id) do update
     set reasons = excluded.reasons, status = 'held', created_at = now(), reviewed_at = null, reviewed_by = null
  returning set_log_id
), cleared as (
  delete from public.lift_reviews r using checked c
   where r.set_log_id = c.id and cardinality(c.reasons) = 0 and r.status = 'held'
  returning r.set_log_id
), stamped as (
  update public.set_logs l
     set logged_on_pro = c.on_pro,
         held_for_review = cardinality(c.reasons) > 0
    from checked c where l.id = c.id
)
select cardinality(reasons) > 0 from checked";

/// Stamps again every already stamped set whose answer changed, for people with any Pro period.
const RESTAMP: &str = "
update public.set_logs l
   set logged_on_pro = x.on_pro
  from (select s.id,
               exists (select 1 from public.pro_periods pp
                        where pp.user_id = s.user_id and s.logged_at >= pp.started_at
                          and (pp.ended_at is null or s.logged_at < pp.ended_at)) as on_pro
          from public.set_logs s
         where s.done and s.logged_at is not null and s.logged_on_pro is not null
           and s.user_id in (select user_id from public.pro_periods)) x
 where l.id = x.id and l.logged_on_pro is distinct from x.on_pro";

/// A workout session is stamped by when it was started.
const SESSIONS: &str = "
update public.workout_sessions w
   set logged_on_pro = x.on_pro
  from (select s.id,
               exists (select 1 from public.pro_periods pp
                        where pp.user_id = s.user_id and s.started_at >= pp.started_at
                          and (pp.ended_at is null or s.started_at < pp.ended_at)) as on_pro
          from public.workout_sessions s
         where s.started_at is not null) x
 where w.id = x.id and w.logged_on_pro is distinct from x.on_pro";
