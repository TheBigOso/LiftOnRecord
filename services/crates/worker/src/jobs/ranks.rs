//! Leaderboard rows (GYM-68.1, GYM-151, GYM-149, GYM-65).
//!
//! One row per person, exercise ('all' for everything added together) and range (the eleven stops
//! 1d to 5y), weights in lb. Only sets that may count for others go in (GYM-151): checked and not
//! deleted, with the same rules as the training stream's `training_done_sets` view (that view shows
//! only the caller's own sets, so the job applies its rules directly), and logged on Pro or owned by
//! someone on Pro now. Held lifts are
//! left out of every number and counted in held_count (only the owner ever gets that back).
//! Body weight, weight class and birth year are copied for the class and age filters; the privacy
//! switches are applied when leaderboard() is read, not here.
//!
//! The whole table is rebuilt in one transaction, so readers see the old rows until the new ones
//! are in.

use sqlx::PgPool;

use super::{load_body_weights, stamp, JobError};

#[derive(Debug, Default, Clone, PartialEq, Eq)]
pub struct RanksReport {
    pub rows: u64,
}

/// Stamps first (so new sets are judged), then rebuilds the rows.
pub async fn run(pool: &PgPool) -> Result<RanksReport, JobError> {
    stamp::run(pool).await?;
    refresh(pool).await
}

pub async fn refresh(pool: &PgPool) -> Result<RanksReport, JobError> {
    let mut tx = pool.begin().await?;
    // One refresh at a time even if two workers run.
    sqlx::query("select pg_advisory_xact_lock(hashtext('gym_worker_ranks'))")
        .execute(&mut *tx)
        .await?;
    load_body_weights(&mut tx).await?;
    sqlx::query("delete from public.leaderboard_rows")
        .execute(&mut *tx)
        .await?;
    let rows = sqlx::query(REFRESH)
        .execute(&mut *tx)
        .await?
        .rows_affected();
    tx.commit().await?;
    Ok(RanksReport { rows })
}

const REFRESH: &str = "
with ranges (range_key, days) as (values
  ('1d', 1), ('7d', 7), ('30d', 30), ('90d', 90), ('180d', 180), ('275d', 275),
  ('1y', 365), ('2y', 730), ('3y', 1095), ('4y', 1460), ('5y', 1825)
), pro_now as (
  select e.user_id from public.entitlements e where private.is_pro(e.user_id)
), sets as (
  select d.user_id, d.exercise_id, d.logged_at, d.held_for_review as held, d.reps,
         public.training_convert(d.weight, d.unit, 'lb') as w_lb
    from public.set_logs d
    join public.workout_sessions w on w.id = d.session_id
    join public.session_exercises e on e.session_id = d.session_id and e.exercise_id = d.exercise_id
   where d.done and d.deleted_at is null and w.deleted_at is null and e.deleted_at is null
     and not d.warm_up -- GYM-915: warm-ups are left out of weight moved and best weight
     and w.status in ('in_progress', 'finished', 'stopped')
     and d.logged_at >= now() - interval '1825 days'
     and d.logged_at <= now() + interval '1 day'
     and (coalesce(d.logged_on_pro, false) or d.user_id in (select user_id from pro_now))
), grouped as (
  select s.user_id, coalesce(s.exercise_id, 'all') as exercise_id, r.range_key,
         grouping(s.exercise_id) as is_all,
         max(s.w_lb) filter (where not s.held) as best_w,
         (array_agg(s.reps order by s.w_lb desc, s.reps desc) filter (where not s.held))[1] as best_r,
         sum(s.w_lb * s.reps) filter (where not s.held) as moved,
         count(*) filter (where s.held) as held_count
    from sets s
    join ranges r on s.logged_at >= now() - make_interval(days => r.days)
   group by grouping sets ((s.user_id, r.range_key, s.exercise_id), (s.user_id, r.range_key))
)
insert into public.leaderboard_rows
  (user_id, exercise_id, range_key, best_weight, best_reps, moved, body_weight_lb, weight_class, birth_year, held_count, refreshed_at)
select g.user_id,
       case when g.is_all = 1 then 'all' else g.exercise_id end,
       g.range_key,
       round(coalesce(g.best_w, 0), 1),
       coalesce(round(g.best_r), 0)::integer,
       round(coalesce(g.moved, 0), 1),
       round(bw.lb, 1),
       case when bw.lb is not null then least(500, greatest(100, ceil(bw.lb / 10) * 10))::integer end,
       p.birth_year,
       g.held_count,
       now()
  from grouped g
  left join worker_body_weight bw on bw.user_id = g.user_id
  left join public.profiles p on p.id = g.user_id";
