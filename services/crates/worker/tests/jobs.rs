//! Worker jobs against local Postgres (database gym_v6, fixture schema in tests/fixture/schema.sql).

mod common;

use common::{days, fresh, go_free, go_pro, now, session, set, user};
use gymbro_clients::expo_push::ExpoPushClient;
use gymbro_clients::resend::ResendClient;
use gymbro_clients::revenuecat::Event;
use gymbro_worker::billing::{apply_revenuecat_event, BillingSettings, Outcome};
use gymbro_worker::jobs::notices::{self, Senders};
use gymbro_worker::jobs::{cleanup, expire, hashes, ranks, stamp};
use serde_json::json;
use sqlx::PgPool;
use time::{Duration, OffsetDateTime};
use uuid::Uuid;
use wiremock::matchers::{method, path};
use wiremock::{Mock, MockServer, ResponseTemplate};

const DB: &str = "gym_v6";

async fn on_pro(pool: &PgPool, set_id: Uuid) -> Option<bool> {
    sqlx::query_scalar("select logged_on_pro from public.set_logs where id = $1")
        .bind(set_id)
        .fetch_one(pool)
        .await
        .unwrap()
}

// ---------- GYM-151 stamping ----------

#[tokio::test]
async fn two_stamp_runs_at_once_judge_each_new_set_once() {
    let (pool, _g) = fresh(DB).await;
    let u = user(&pool, None).await;
    let t = now();
    go_pro(&pool, u, t - days(10)).await;
    let s = session(&pool, u, t - days(2)).await;
    for i in 0..20 {
        set(
            &pool,
            u,
            s,
            "squat",
            100.0 + f64::from(i),
            "lb",
            5.0,
            t - days(2) + Duration::minutes(i64::from(i) * 3),
        )
        .await;
    }
    // The stamp job and the ranks job (which stamps first) can fire together.
    let (a, b) = tokio::join!(stamp::run(&pool), stamp::run(&pool));
    let (a, b) = (a.unwrap(), b.unwrap());
    assert_eq!(
        a.new_sets + b.new_sets,
        20,
        "each new set judged once: {a:?} {b:?}"
    );
}

#[tokio::test]
async fn sets_are_stamped_by_when_they_were_lifted() {
    let (pool, _g) = fresh(DB).await;
    let u = user(&pool, None).await;
    let t = now();
    // Pro from 10 days ago to 5 days ago, then Pro again from 1 day ago (open).
    go_pro(&pool, u, t - days(10)).await;
    go_free(&pool, u, t - days(5)).await;
    go_pro(&pool, u, t - days(1)).await;
    let s = session(&pool, u, t - days(12)).await;
    let before = set(&pool, u, s, "squat", 200.0, "lb", 5.0, t - days(12)).await;
    let during = set(&pool, u, s, "squat", 200.0, "lb", 5.0, t - days(7)).await;
    let edge_start = set(&pool, u, s, "squat", 200.0, "lb", 5.0, t - days(10)).await;
    let edge_end = set(&pool, u, s, "squat", 200.0, "lb", 5.0, t - days(5)).await;
    let gap = set(&pool, u, s, "squat", 200.0, "lb", 5.0, t - days(3)).await;
    let now_pro = set(
        &pool,
        u,
        s,
        "squat",
        200.0,
        "lb",
        5.0,
        t - Duration::hours(2),
    )
    .await;
    // Not checked yet: never stamped.
    let open = Uuid::new_v4();
    sqlx::query("insert into public.set_logs (id, user_id, session_id, exercise_id, weight, unit, reps) values ($1, $2, $3, 'squat', 100, 'lb', 5)")
        .bind(open).bind(u).bind(s).execute(&pool).await.unwrap();

    let report = stamp::run(&pool).await.unwrap();
    assert_eq!(report.new_sets, 6);
    assert_eq!(on_pro(&pool, before).await, Some(false));
    assert_eq!(on_pro(&pool, during).await, Some(true));
    assert_eq!(on_pro(&pool, edge_start).await, Some(true)); // start counts
    assert_eq!(on_pro(&pool, edge_end).await, Some(false)); // end does not
    assert_eq!(on_pro(&pool, gap).await, Some(false));
    assert_eq!(on_pro(&pool, now_pro).await, Some(true));
    assert_eq!(on_pro(&pool, open).await, None);

    // A set lifted 7 days ago on Pro but synced only now is still judged by when it was lifted.
    let late = set(
        &pool,
        u,
        s,
        "squat",
        200.0,
        "lb",
        5.0,
        t - days(7) + Duration::minutes(3),
    )
    .await;
    stamp::run(&pool).await.unwrap();
    assert_eq!(on_pro(&pool, late).await, Some(true));

    // A refund ends the open period 3 hours ago: the set from 2 hours ago is stamped again.
    go_free(&pool, u, t - Duration::hours(3)).await;
    let report = stamp::run(&pool).await.unwrap();
    assert_eq!(report.restamped_sets, 1);
    assert_eq!(on_pro(&pool, now_pro).await, Some(false));

    // The session started 12 days ago (Free) is stamped too.
    let session_pro: Option<bool> =
        sqlx::query_scalar("select logged_on_pro from public.workout_sessions where id = $1")
            .bind(s)
            .fetch_one(&pool)
            .await
            .unwrap();
    assert_eq!(session_pro, Some(false));

    // Running again changes nothing.
    let again = stamp::run(&pool).await.unwrap();
    assert_eq!(
        (again.new_sets, again.restamped_sets, again.sessions),
        (0, 0, 0)
    );
}

#[tokio::test]
async fn suspicious_new_sets_are_held_for_review_once() {
    let (pool, _g) = fresh(DB).await;
    let u = user(&pool, None).await;
    let t = now();
    let s1 = session(&pool, u, t - days(3)).await;
    set(&pool, u, s1, "bench", 200.0, "lb", 5.0, t - days(3)).await;
    let s2 = session(&pool, u, t - days(1)).await;
    let exactly_20 = set(&pool, u, s2, "bench", 220.0, "lb", 5.0, t - days(1)).await;
    // 110 kg is 242.5 lb: more than 20 lb over the best of 220.
    let jump = set(
        &pool,
        u,
        s2,
        "bench",
        110.0,
        "kg",
        5.0,
        t - days(1) + Duration::minutes(4),
    )
    .await;
    // Checked 2 seconds after the set before, with 10 reps: too fast.
    let quick = set(
        &pool,
        u,
        s2,
        "bench",
        100.0,
        "lb",
        10.0,
        t - days(1) + Duration::minutes(4) + Duration::seconds(2),
    )
    .await;
    // After the held jump, 245 lb is still more than 20 over 220 (a held lift never raises the best).
    let after = set(
        &pool,
        u,
        s2,
        "bench",
        245.0,
        "lb",
        3.0,
        t - days(1) + Duration::minutes(9),
    )
    .await;

    let report = stamp::run(&pool).await.unwrap();
    assert_eq!(report.held, 3);
    let reviews: Vec<(Uuid, Vec<String>)> = sqlx::query_as(
        "select set_log_id, reasons from public.lift_reviews order by created_at, set_log_id",
    )
    .fetch_all(&pool)
    .await
    .unwrap();
    let reasons_for = |id: Uuid| reviews.iter().find(|r| r.0 == id).map(|r| r.1.clone());
    assert_eq!(reasons_for(exactly_20), None);
    assert_eq!(
        reasons_for(jump),
        Some(vec!["over_previous_best".to_string()])
    );
    assert_eq!(reasons_for(quick), Some(vec!["too_fast".to_string()]));
    assert_eq!(
        reasons_for(after),
        Some(vec!["over_previous_best".to_string()])
    );
    let held: bool =
        sqlx::query_scalar("select held_for_review from public.set_logs where id = $1")
            .bind(jump)
            .fetch_one(&pool)
            .await
            .unwrap();
    assert!(held);

    // Body weight jump over 10 lb in 7 days holds the next set.
    sqlx::query("insert into public.body_weight_logs (user_id, weight, unit, logged_at) values ($1, 180, 'lb', $2), ($1, 195, 'lb', $3)")
        .bind(u).bind(t - days(9)).bind(t - days(1)).execute(&pool).await.unwrap();
    let s3 = session(&pool, u, t).await;
    let bw = set(
        &pool,
        u,
        s3,
        "curl",
        30.0,
        "lb",
        10.0,
        t - Duration::minutes(1),
    )
    .await;
    stamp::run(&pool).await.unwrap();
    let reasons: Vec<String> =
        sqlx::query_scalar("select reasons from public.lift_reviews where set_log_id = $1")
            .bind(bw)
            .fetch_one(&pool)
            .await
            .unwrap();
    assert_eq!(reasons, ["body_weight_jump"]);

    // No second review row on another run.
    stamp::run(&pool).await.unwrap();
    let count: i64 = sqlx::query_scalar("select count(*) from public.lift_reviews")
        .fetch_one(&pool)
        .await
        .unwrap();
    assert_eq!(count, 4);
}

// GYM-915: a warm-up set is never held and never counts as the previous best.
#[tokio::test]
async fn warm_up_sets_are_never_held_or_the_previous_best() {
    let (pool, _g) = fresh(DB).await;
    let u = user(&pool, None).await;
    let t = now();
    let s1 = session(&pool, u, t - days(3)).await;
    set(&pool, u, s1, "bench", 200.0, "lb", 5.0, t - days(3)).await;
    let s2 = session(&pool, u, t - days(1)).await;
    // 300 lb is far over 220, but it is a warm-up.
    let warm_up = set(&pool, u, s2, "bench", 300.0, "lb", 5.0, t - days(1)).await;
    sqlx::query("update public.set_logs set warm_up = true where id = $1")
        .bind(warm_up)
        .execute(&pool)
        .await
        .unwrap();
    // 215 lb is within 20 lb of 200 (the warm-up is not the best to beat).
    let fine = set(
        &pool,
        u,
        s2,
        "bench",
        215.0,
        "lb",
        5.0,
        t - days(1) + Duration::minutes(4),
    )
    .await;
    // 245 lb is more than 20 over 215.
    let jump = set(
        &pool,
        u,
        s2,
        "bench",
        245.0,
        "lb",
        5.0,
        t - days(1) + Duration::minutes(9),
    )
    .await;

    let report = stamp::run(&pool).await.unwrap();
    assert_eq!(report.held, 1);
    let held: Vec<Uuid> =
        sqlx::query_scalar("select id from public.set_logs where held_for_review order by id")
            .fetch_all(&pool)
            .await
            .unwrap();
    assert_eq!(held, vec![jump]);
    assert!(!held.contains(&warm_up));
    assert!(!held.contains(&fine));
}

// ---------- Batch 3 finding F4: an edited set is judged by the 20 lb hold again ----------
// Ryan, 2026-12-12: edited or added past workouts count on the leaderboards, and the 20 lb hold still applies.

/// Changes a set the way an edit in the app does: the same row, new numbers. Runs as the database owner, so the
/// `set_logs_rejudge` trigger (migration 11920) is what clears the stamp, exactly as for the app.
async fn edit_set(pool: &PgPool, id: Uuid, weight: f64, unit: &str, reps: f64) {
    sqlx::query("update public.set_logs set weight = $2, unit = $3, reps = $4 where id = $1")
        .bind(id)
        .bind(weight)
        .bind(unit)
        .bind(reps)
        .execute(pool)
        .await
        .unwrap();
}

async fn held(pool: &PgPool, id: Uuid) -> bool {
    sqlx::query_scalar("select held_for_review from public.set_logs where id = $1")
        .bind(id)
        .fetch_one(pool)
        .await
        .unwrap()
}

async fn review(pool: &PgPool, id: Uuid) -> Option<(Vec<String>, String)> {
    sqlx::query_as("select reasons, status from public.lift_reviews where set_log_id = $1")
        .bind(id)
        .fetch_optional(pool)
        .await
        .unwrap()
}

// A new 400 lb lift after a 135 lb best is held (the rule for new rows, unchanged).
#[tokio::test]
async fn f4_new_400_lb_lift_after_a_135_lb_best_is_held() {
    let (pool, _g) = fresh(DB).await;
    let u = user(&pool, None).await;
    let t = now();
    let s1 = session(&pool, u, t - days(3)).await;
    let best = set(&pool, u, s1, "bench", 135.0, "lb", 5.0, t - days(3)).await;
    let s2 = session(&pool, u, t - days(1)).await;
    let big = set(&pool, u, s2, "bench", 400.0, "lb", 5.0, t - days(1)).await;

    let report = stamp::run(&pool).await.unwrap();
    assert_eq!((report.new_sets, report.held), (2, 1));
    assert!(!held(&pool, best).await);
    assert!(held(&pool, big).await);
    assert_eq!(
        review(&pool, big).await,
        Some((vec!["over_previous_best".to_string()], "held".to_string()))
    );
    assert!(on_pro(&pool, big).await.is_some()); // judged and stamped
}

// Editing an existing 135 lb set to 400 lb is held, whether or not an earlier set exists, and the 400 does not
// count on the leaderboard.
#[tokio::test]
async fn f4_editing_a_135_lb_set_to_400_lb_is_held() {
    let (pool, _g) = fresh(DB).await;
    let t = now();

    // The only set of this exercise ever: the weight it had before the edit is the previous best.
    let a = user(&pool, None).await;
    go_pro(&pool, a, t - days(60)).await;
    let sa = session(&pool, a, t - days(2)).await;
    let only = set(&pool, a, sa, "bench", 135.0, "lb", 5.0, t - days(2)).await;
    stamp::run(&pool).await.unwrap();
    assert!(!held(&pool, only).await);
    assert_eq!(on_pro(&pool, only).await, Some(true));

    edit_set(&pool, only, 400.0, "lb", 5.0).await;
    // The edit sent it back to be judged.
    assert_eq!(on_pro(&pool, only).await, None);
    let report = stamp::run(&pool).await.unwrap();
    assert_eq!((report.new_sets, report.held), (1, 1));
    assert!(held(&pool, only).await);
    assert_eq!(on_pro(&pool, only).await, Some(true));
    assert_eq!(
        review(&pool, only).await,
        Some((vec!["over_previous_best".to_string()], "held".to_string()))
    );
    // Not run again, and not a second review.
    let again = stamp::run(&pool).await.unwrap();
    assert_eq!((again.new_sets, again.held), (0, 0));

    // The leaderboard leaves the held 400 out (best 0, one held lift).
    ranks::run(&pool).await.unwrap();
    let r = row(&pool, a, "bench", "30d").await.unwrap();
    assert_eq!((r.best_weight, r.moved, r.held_count), (0.0, 0.0, 1));

    // An earlier best exists: the edited later set is held on the usual rule too.
    let b = user(&pool, None).await;
    let sb1 = session(&pool, b, t - days(5)).await;
    set(&pool, b, sb1, "bench", 135.0, "lb", 5.0, t - days(5)).await;
    let sb2 = session(&pool, b, t - days(1)).await;
    let later = set(&pool, b, sb2, "bench", 135.0, "lb", 5.0, t - days(1)).await;
    stamp::run(&pool).await.unwrap();
    assert!(!held(&pool, later).await);
    edit_set(&pool, later, 400.0, "lb", 5.0).await;
    stamp::run(&pool).await.unwrap();
    assert!(held(&pool, later).await);

    // The unit counts: 135 lb edited to 200 kg (440 lb) is held, 135 lb edited to 60 kg (132 lb) is not.
    let c = user(&pool, None).await;
    let sc = session(&pool, c, t - days(1)).await;
    let kg_up = set(&pool, c, sc, "squat", 135.0, "lb", 5.0, t - days(1)).await;
    let kg_ok = set(
        &pool,
        c,
        sc,
        "curl",
        135.0,
        "lb",
        5.0,
        t - days(1) + Duration::minutes(10),
    )
    .await;
    stamp::run(&pool).await.unwrap();
    edit_set(&pool, kg_up, 200.0, "kg", 5.0).await;
    edit_set(&pool, kg_ok, 60.0, "kg", 5.0).await;
    stamp::run(&pool).await.unwrap();
    assert!(held(&pool, kg_up).await);
    assert!(!held(&pool, kg_ok).await);

    // Turning a 300 lb warm-up into a real set judges it (a warm-up is never held, a real set can be).
    let d = user(&pool, None).await;
    let sd1 = session(&pool, d, t - days(5)).await;
    set(&pool, d, sd1, "bench", 135.0, "lb", 5.0, t - days(5)).await;
    let sd2 = session(&pool, d, t - days(1)).await;
    let warm = set(&pool, d, sd2, "bench", 300.0, "lb", 5.0, t - days(1)).await;
    sqlx::query("update public.set_logs set warm_up = true where id = $1")
        .bind(warm)
        .execute(&pool)
        .await
        .unwrap();
    stamp::run(&pool).await.unwrap();
    assert!(!held(&pool, warm).await);
    sqlx::query("update public.set_logs set warm_up = false where id = $1")
        .bind(warm)
        .execute(&pool)
        .await
        .unwrap();
    stamp::run(&pool).await.unwrap();
    assert!(held(&pool, warm).await);
}

// An edit that stays within 20 lb of the previous best, or changes nothing about the lift, is not held.
#[tokio::test]
async fn f4_an_edit_within_the_limit_is_not_held() {
    let (pool, _g) = fresh(DB).await;
    let u = user(&pool, None).await;
    let t = now();
    let s1 = session(&pool, u, t - days(1)).await;
    let id = set(&pool, u, s1, "bench", 135.0, "lb", 5.0, t - days(1)).await;
    stamp::run(&pool).await.unwrap();

    // Exactly 20 lb over the weight it had: fine.
    edit_set(&pool, id, 155.0, "lb", 5.0).await;
    let r = stamp::run(&pool).await.unwrap();
    assert_eq!((r.new_sets, r.held), (1, 0));
    assert!(!held(&pool, id).await);
    assert!(review(&pool, id).await.is_none());
    // More reps at the same weight: judged again, still fine.
    edit_set(&pool, id, 155.0, "lb", 8.0).await;
    let r = stamp::run(&pool).await.unwrap();
    assert_eq!((r.new_sets, r.held), (1, 0));
    assert!(!held(&pool, id).await);

    // A change that is not the lift (the set number, the done mark's time) keeps the stamp and is not judged again.
    let stamp_before = on_pro(&pool, id).await;
    assert!(stamp_before.is_some());
    sqlx::query("update public.set_logs set set_number = 2, logged_at = logged_at + interval '1 minute' where id = $1")
        .bind(id)
        .execute(&pool)
        .await
        .unwrap();
    assert_eq!(on_pro(&pool, id).await, stamp_before);
    let r = stamp::run(&pool).await.unwrap();
    assert_eq!(r.new_sets, 0);
    assert!(!held(&pool, id).await);

    // More than 20 lb over the best it ever counted at (155) is held: 176 lb.
    edit_set(&pool, id, 176.0, "lb", 8.0).await;
    stamp::run(&pool).await.unwrap();
    assert!(held(&pool, id).await);
}

// An edit that lowers a weight still counts, and it lifts a hold and a pending review that the old number caused.
#[tokio::test]
async fn f4_an_edit_that_lowers_a_weight_still_counts() {
    let (pool, _g) = fresh(DB).await;
    let u = user(&pool, None).await;
    let t = now();
    go_pro(&pool, u, t - days(60)).await;
    let s1 = session(&pool, u, t - days(1)).await;
    let id = set(&pool, u, s1, "bench", 135.0, "lb", 5.0, t - days(1)).await;
    stamp::run(&pool).await.unwrap();

    // Lower: 135 to 100 counts, and the leaderboard has it.
    edit_set(&pool, id, 100.0, "lb", 5.0).await;
    let r = stamp::run(&pool).await.unwrap();
    assert_eq!((r.new_sets, r.held), (1, 0));
    assert!(!held(&pool, id).await);
    ranks::run(&pool).await.unwrap();
    let row100 = row(&pool, u, "bench", "30d").await.unwrap();
    assert_eq!((row100.best_weight, row100.held_count), (100.0, 0));

    // Raised to 400: held (the best it counted at was 135). Then corrected down to 140: the hold and the review go.
    edit_set(&pool, id, 400.0, "lb", 5.0).await;
    stamp::run(&pool).await.unwrap();
    assert!(held(&pool, id).await);
    assert!(review(&pool, id).await.is_some());
    edit_set(&pool, id, 140.0, "lb", 5.0).await;
    let r = stamp::run(&pool).await.unwrap();
    assert_eq!((r.new_sets, r.held), (1, 0));
    assert!(!held(&pool, id).await);
    assert!(review(&pool, id).await.is_none());
    ranks::run(&pool).await.unwrap();
    let row140 = row(&pool, u, "bench", "30d").await.unwrap();
    assert_eq!((row140.best_weight, row140.held_count), (140.0, 0));

    // A held lift that Ryan approved is judged again when the number changes: back to held, not approved.
    edit_set(&pool, id, 400.0, "lb", 5.0).await;
    stamp::run(&pool).await.unwrap();
    sqlx::query("update public.lift_reviews set status = 'approved', reviewed_at = now() where set_log_id = $1")
        .bind(id)
        .execute(&pool)
        .await
        .unwrap();
    edit_set(&pool, id, 450.0, "lb", 5.0).await;
    stamp::run(&pool).await.unwrap();
    assert!(held(&pool, id).await);
    let (_, status) = review(&pool, id).await.unwrap();
    assert_eq!(status, "held");
    // A held number never raises the best it counted at (140): 145 is fine, and then 145 is the best, so 165 is
    // fine and 166 is not.
    edit_set(&pool, id, 145.0, "lb", 5.0).await;
    stamp::run(&pool).await.unwrap();
    assert!(!held(&pool, id).await);
    edit_set(&pool, id, 166.0, "lb", 5.0).await;
    stamp::run(&pool).await.unwrap();
    assert!(held(&pool, id).await);
}

// ---------- GYM-68.1 leaderboard rows ----------

#[derive(Debug, sqlx::FromRow, PartialEq)]
struct Row {
    best_weight: f64,
    best_reps: i32,
    moved: f64,
    body_weight_lb: Option<f64>,
    weight_class: Option<i32>,
    birth_year: Option<i32>,
    held_count: i32,
}

async fn row(pool: &PgPool, u: Uuid, exercise: &str, range: &str) -> Option<Row> {
    sqlx::query_as(
        "select best_weight::float8 as best_weight, best_reps, moved::float8 as moved, body_weight_lb::float8 as body_weight_lb,
                weight_class, birth_year, held_count
           from public.leaderboard_rows where user_id = $1 and exercise_id = $2 and range_key = $3",
    )
    .bind(u).bind(exercise).bind(range).fetch_optional(pool).await.unwrap()
}

#[tokio::test]
async fn leaderboard_rows_follow_the_pro_rules_and_units() {
    let (pool, _g) = fresh(DB).await;
    let t = now();
    // A: Pro now, lifts in lb and kg, one held lift, body weight and birth year.
    let a = user(&pool, None).await;
    go_pro(&pool, a, t - days(60)).await;
    sqlx::query("update public.profiles set birth_year = 1984 where id = $1")
        .bind(a)
        .execute(&pool)
        .await
        .unwrap();
    sqlx::query("insert into public.body_weight_logs (user_id, weight, unit, logged_at) values ($1, 84, 'kg', $2)").bind(a).bind(t - days(20)).execute(&pool).await.unwrap();
    let sa = session(&pool, a, t - days(10)).await;
    set(&pool, a, sa, "bench", 200.0, "lb", 5.0, t - days(10)).await;
    set(
        &pool,
        a,
        sa,
        "bench",
        95.0,
        "kg",
        3.0,
        t - days(10) + Duration::minutes(5),
    )
    .await; // 209.4 lb
    let sa2 = session(&pool, a, t - days(2)).await;
    set(&pool, a, sa2, "squat", 300.0, "lb", 5.0, t - days(2)).await;
    set(
        &pool,
        a,
        sa2,
        "squat",
        400.0,
        "lb",
        1.0,
        t - days(2) + Duration::minutes(5),
    )
    .await; // held: 100 over best

    // B: was Pro 50 to 40 days ago, Free now. Pro lifts stay; Free lifts do not show.
    let b = user(&pool, None).await;
    go_pro(&pool, b, t - days(50)).await;
    go_free(&pool, b, t - days(40)).await;
    let sb = session(&pool, b, t - days(45)).await;
    set(&pool, b, sb, "bench", 150.0, "lb", 10.0, t - days(45)).await;
    let sb2 = session(&pool, b, t - days(20)).await;
    set(&pool, b, sb2, "bench", 160.0, "lb", 10.0, t - days(20)).await;

    // C: never Pro. No rows. Then pays: the Free time shows up with its real dates.
    let c = user(&pool, None).await;
    let sc = session(&pool, c, t - days(100)).await;
    set(&pool, c, sc, "deadlift", 315.0, "lb", 5.0, t - days(100)).await;

    let report = ranks::run(&pool).await.unwrap();
    assert!(report.rows > 0);

    let a_bench_30 = row(&pool, a, "bench", "30d").await.unwrap();
    assert_eq!(a_bench_30.best_weight, 209.4);
    assert_eq!(a_bench_30.best_reps, 3);
    assert_eq!(a_bench_30.moved, 1628.3); // 200*5 + 209.44*3
    assert_eq!(a_bench_30.body_weight_lb, Some(185.2));
    assert_eq!(a_bench_30.weight_class, Some(190));
    assert_eq!(a_bench_30.birth_year, Some(1984));
    assert!(row(&pool, a, "bench", "7d").await.is_none()); // lifted 10 days ago
    let a_squat = row(&pool, a, "squat", "7d").await.unwrap();
    assert_eq!(
        (a_squat.best_weight, a_squat.moved, a_squat.held_count),
        (300.0, 1500.0, 1)
    );
    let a_all = row(&pool, a, "all", "30d").await.unwrap();
    assert_eq!((a_all.moved, a_all.held_count), (3128.3, 1));
    assert_eq!(row(&pool, a, "all", "5y").await.unwrap().moved, 3128.3);

    let b_bench = row(&pool, b, "bench", "90d").await.unwrap();
    assert_eq!((b_bench.best_weight, b_bench.moved), (150.0, 1500.0)); // the Free 160 is left out
    assert!(row(&pool, b, "bench", "30d").await.is_none());
    assert!(row(&pool, c, "all", "5y").await.is_none());

    // C pays: Free-time lifts count, in the range of when they were lifted.
    go_pro(&pool, c, t).await;
    ranks::run(&pool).await.unwrap();
    assert_eq!(
        row(&pool, c, "deadlift", "180d").await.unwrap().moved,
        1575.0
    );
    assert!(row(&pool, c, "deadlift", "90d").await.is_none());

    // B pays again too: the Free 160 now shows; cancelling again hides it again, nothing deleted.
    go_pro(&pool, b, t).await;
    ranks::run(&pool).await.unwrap();
    assert_eq!(
        row(&pool, b, "bench", "30d").await.unwrap().best_weight,
        160.0
    );
    go_free(&pool, b, t + Duration::seconds(1)).await;
    ranks::run(&pool).await.unwrap();
    assert!(row(&pool, b, "bench", "30d").await.is_none());
    let kept: i64 = sqlx::query_scalar("select count(*) from public.set_logs where user_id = $1")
        .bind(b)
        .fetch_one(&pool)
        .await
        .unwrap();
    assert_eq!(kept, 2);

    // Deleted sets and deleted sessions never count.
    sqlx::query("update public.workout_sessions set deleted_at = now() where id = $1")
        .bind(sa2)
        .execute(&pool)
        .await
        .unwrap();
    ranks::run(&pool).await.unwrap();
    assert!(row(&pool, a, "squat", "7d").await.is_none());
}

#[tokio::test]
async fn leaderboard_rows_count_free_accounts_while_everyone_is_pro_and_not_after() {
    let (pool, _g) = fresh(DB).await;
    let t = now();
    // A Free account that never paid, with one lift. B pays, so the board is never empty.
    let free = user(&pool, None).await;
    let s = session(&pool, free, t - days(3)).await;
    set(&pool, free, s, "bench", 100.0, "lb", 10.0, t - days(3)).await;
    let paid = user(&pool, None).await;
    go_pro(&pool, paid, t - days(30)).await;
    let sp = session(&pool, paid, t - days(3)).await;
    set(&pool, paid, sp, "bench", 200.0, "lb", 5.0, t - days(3)).await;
    let switch = |on: bool| {
        let pool = pool.clone();
        async move {
            sqlx::query("select public.service_set_pro_for_everyone($1)")
                .bind(on)
                .execute(&pool)
                .await
                .unwrap();
        }
    };

    // Switch off (the stand-in's start): Free lifts are left out, as always.
    ranks::run(&pool).await.unwrap();
    assert!(row(&pool, free, "bench", "30d").await.is_none());
    assert_eq!(
        row(&pool, paid, "bench", "30d").await.unwrap().moved,
        1000.0
    );

    // Switch on: the Free account is ranked on the lift it made while Free.
    switch(true).await;
    ranks::run(&pool).await.unwrap();
    let r = row(&pool, free, "bench", "30d").await.unwrap();
    assert_eq!((r.best_weight, r.moved), (100.0, 1000.0));
    assert_eq!(
        row(&pool, paid, "bench", "30d").await.unwrap().moved,
        1000.0
    );
    let plan: String =
        sqlx::query_scalar("select plan from public.entitlements where user_id = $1")
            .bind(free)
            .fetch_one(&pool)
            .await
            .unwrap();
    assert_eq!(plan, "free", "the plan row is not rewritten");

    // Switch off again: back to exactly the old answer, nothing else changed or deleted.
    switch(false).await;
    ranks::run(&pool).await.unwrap();
    assert!(row(&pool, free, "bench", "30d").await.is_none());
    assert_eq!(
        row(&pool, paid, "bench", "30d").await.unwrap().moved,
        1000.0
    );
    let kept: i64 = sqlx::query_scalar("select count(*) from public.set_logs where user_id = $1")
        .bind(free)
        .fetch_one(&pool)
        .await
        .unwrap();
    assert_eq!(kept, 1);
}

// ---------- GYM-117 expiry ----------

#[tokio::test]
async fn pro_turns_off_at_the_end_of_the_paid_period() {
    let (pool, _g) = fresh(DB).await;
    let t = now();
    let ended = user(&pool, None).await;
    let running = user(&pool, None).await;
    let renewing = user(&pool, None).await;
    for (u, ends) in [
        (ended, Some(t - Duration::minutes(5))),
        (running, Some(t + days(9))),
        (renewing, None),
    ] {
        sqlx::query("select public.service_set_entitlement($1, 'pro', 'monthly', 'play_store', $2, null, $3, false, $4)")
            .bind(u).bind(ends.is_none()).bind(ends).bind(t - days(20)).execute(&pool).await.unwrap();
    }
    assert_eq!(expire::run(&pool).await.unwrap(), 1);
    let plans: Vec<(Uuid, String)> =
        sqlx::query_as("select user_id, plan from public.entitlements")
            .fetch_all(&pool)
            .await
            .unwrap();
    let plan = |u: Uuid| plans.iter().find(|p| p.0 == u).unwrap().1.clone();
    assert_eq!(
        (
            plan(ended).as_str(),
            plan(running).as_str(),
            plan(renewing).as_str()
        ),
        ("free", "pro", "pro")
    );
    // The period closes at ends_at, not when the job ran, so sets in between are Free.
    let closed: OffsetDateTime =
        sqlx::query_scalar("select ended_at from public.pro_periods where user_id = $1")
            .bind(ended)
            .fetch_one(&pool)
            .await
            .unwrap();
    assert!((closed - (t - Duration::minutes(5))).abs() < Duration::milliseconds(1));
    assert_eq!(expire::run(&pool).await.unwrap(), 0);
}

// ---------- GYM-200 notices ----------

struct Mocks {
    email: MockServer,
    push: MockServer,
}

async fn mocks() -> Mocks {
    let email = MockServer::start().await;
    Mock::given(method("POST"))
        .and(path("/emails"))
        .respond_with(ResponseTemplate::new(200).set_body_json(json!({"id": "e1"})))
        .mount(&email)
        .await;
    let push = MockServer::start().await;
    Mock::given(method("POST"))
        .and(path("/--/api/v2/push/send"))
        .respond_with(
            ResponseTemplate::new(200)
                .set_body_json(json!({"data": [{"status": "ok", "id": "p1"}]})),
        )
        .mount(&push)
        .await;
    Mocks { email, push }
}

fn senders(m: &Mocks) -> Senders {
    Senders {
        email: Some(ResendClient::new(
            m.email.uri(),
            "re_test",
            "gymbro <hello@example.com>",
        )),
        push: Some(ExpoPushClient::new(m.push.uri(), None)),
        keep_pro_web_url: None,
    }
}

async fn cancelled(
    pool: &PgPool,
    email: &str,
    ends: OffsetDateTime,
    cancelled_at: OffsetDateTime,
) -> Uuid {
    let u = user(pool, Some(email)).await;
    sqlx::query("select public.service_set_entitlement($1, 'pro', 'monthly', 'app_store', false, null, $2, false, $3)")
        .bind(u).bind(ends).bind(ends - days(365)).execute(pool).await.unwrap();
    sqlx::query("insert into public.billing_events (id, user_id, kind, payload, received_at) values ($1, $2, 'CANCELLATION', '{}', $3)")
        .bind(Uuid::new_v4().to_string()).bind(u).bind(cancelled_at).execute(pool).await.unwrap();
    sqlx::query("insert into public.push_tokens (token, user_id, platform) values ($1, $2, 'ios')")
        .bind(format!("ExponentPushToken[{u}]"))
        .bind(u)
        .execute(pool)
        .await
        .unwrap();
    u
}

async fn sent(pool: &PgPool, u: Uuid) -> Vec<(i16, String)> {
    sqlx::query_as("select days_before, channel from public.pro_end_notices where user_id = $1 order by days_before desc, channel")
        .bind(u).fetch_all(pool).await.unwrap()
}

#[tokio::test]
async fn pro_end_notices_go_out_once_at_30_14_and_3_days() {
    let (pool, _g) = fresh(DB).await;
    let m = mocks().await;
    let s = senders(&m);
    let start = now();
    let ends = start + days(60);
    let u = cancelled(&pool, "early@example.com", ends, start - days(1)).await;
    // Cancelled with 20 days left: no 30 day message.
    let late = cancelled(&pool, "late@example.com", ends, ends - days(20)).await;
    // Turned renewal back on: nothing.
    let renewed = cancelled(&pool, "renewed@example.com", ends, start - days(1)).await;
    sqlx::query("update public.entitlements set will_renew = true, renews_at = ends_at, ends_at = null where user_id = $1").bind(renewed).execute(&pool).await.unwrap();
    // Notifications off on the phone: email only.
    let quiet = cancelled(&pool, "quiet@example.com", ends, start - days(1)).await;
    sqlx::query("insert into public.notification_prefs (user_id, pro_ending) values ($1, false)")
        .bind(quiet)
        .execute(&pool)
        .await
        .unwrap();

    let at = |days_left: i64| ends - days(days_left) + Duration::hours(1);
    let r = notices::run_at(&pool, &s, at(31)).await.unwrap();
    assert_eq!((r.emails, r.pushes), (0, 0));
    let r = notices::run_at(&pool, &s, at(30)).await.unwrap();
    assert_eq!((r.emails, r.pushes), (2, 1)); // u email + push, quiet email
                                              // Hourly runs and a restart send nothing twice.
    for h in 1..5 {
        let r = notices::run_at(&pool, &s, at(30) + Duration::hours(h))
            .await
            .unwrap();
        assert_eq!((r.emails, r.pushes), (0, 0));
    }
    notices::run_at(&pool, &s, at(14)).await.unwrap();
    notices::run_at(&pool, &s, at(3)).await.unwrap();
    notices::run_at(&pool, &s, ends + Duration::hours(1))
        .await
        .unwrap();

    let both = |points: &[i16]| {
        points
            .iter()
            .flat_map(|&p| [(p, "email".to_string()), (p, "push".to_string())])
            .collect::<Vec<_>>()
    };
    assert_eq!(sent(&pool, u).await, both(&[30, 14, 3]));
    assert_eq!(sent(&pool, late).await, both(&[14, 3]));
    assert!(sent(&pool, renewed).await.is_empty());
    assert_eq!(
        sent(&pool, quiet).await,
        vec![
            (30, "email".into()),
            (14, "email".into()),
            (3, "email".into())
        ]
    );

    // The email says the date and how to keep Pro.
    let emails = m.email.received_requests().await.unwrap();
    let first: serde_json::Value = serde_json::from_slice(&emails[0].body).unwrap();
    assert!(first["subject"]
        .as_str()
        .unwrap()
        .starts_with("Your Pro ends on "));
    assert!(first["text"]
        .as_str()
        .unwrap()
        .contains("https://apps.apple.com/account/subscriptions"));
    assert_eq!(emails.len(), 3 + 2 + 3);
}

#[tokio::test]
async fn notices_skip_missed_points_retry_failures_and_drop_dead_tokens() {
    let (pool, _g) = fresh(DB).await;
    let ends = now() + days(60);
    let u = cancelled(&pool, "a@example.com", ends, now() - days(5)).await;

    // Email down, push says the token is dead: nothing kept as sent, token removed.
    let email = MockServer::start().await;
    Mock::given(method("POST"))
        .respond_with(ResponseTemplate::new(500))
        .mount(&email)
        .await;
    let push = MockServer::start().await;
    Mock::given(method("POST")).respond_with(ResponseTemplate::new(200).set_body_json(
        json!({"data": [{"status": "error", "message": "not registered", "details": {"error": "DeviceNotRegistered"}}]}))).mount(&push).await;
    let down = Senders {
        email: Some(ResendClient::new(email.uri(), "k", "a@b.c")),
        push: Some(ExpoPushClient::new(push.uri(), None)),
        keep_pro_web_url: None,
    };
    let r = notices::run_at(&pool, &down, ends - days(30))
        .await
        .unwrap();
    assert_eq!(r.failed, 2);
    assert!(sent(&pool, u).await.is_empty());
    let tokens: i64 = sqlx::query_scalar("select count(*) from public.push_tokens")
        .fetch_one(&pool)
        .await
        .unwrap();
    assert_eq!(tokens, 0);

    // The worker was down from day 30 to day 13: the 30 day point is never sent late, the 14 day one is.
    let m = mocks().await;
    let r = notices::run_at(&pool, &senders(&m), ends - days(13))
        .await
        .unwrap();
    assert_eq!(r.emails, 1);
    assert_eq!(sent(&pool, u).await, vec![(14, "email".to_string())]);
}

// ---------- findable hashes ----------

#[tokio::test]
async fn findable_hashes_follow_emails_and_phones() {
    let (pool, _g) = fresh(DB).await;
    let u = user(&pool, Some("  Lifter@Example.COM ")).await;
    sqlx::query("update public.profiles set phone = '+1 (775) 555-0123' where id = $1")
        .bind(u)
        .execute(&pool)
        .await
        .unwrap();
    let bad_phone = user(&pool, Some("b@example.com")).await;
    sqlx::query("update public.profiles set phone = '775-555-0123' where id = $1")
        .bind(bad_phone)
        .execute(&pool)
        .await
        .unwrap();
    // An account without a profile is not findable.
    sqlx::query("insert into auth.users (email) values ('noprofile@example.com')")
        .execute(&pool)
        .await
        .unwrap();

    let r = hashes::run(&pool).await.unwrap();
    assert_eq!((r.added, r.removed), (3, 0));
    let mine: Vec<(String, String)> = sqlx::query_as(
        "select kind, hash from public.findable_hashes where user_id = $1 order by kind",
    )
    .bind(u)
    .fetch_all(&pool)
    .await
    .unwrap();
    let expected_email: String =
        sqlx::query_scalar("select encode(sha256('lifter@example.com'::bytea), 'hex')")
            .fetch_one(&pool)
            .await
            .unwrap();
    let expected_phone: String =
        sqlx::query_scalar("select encode(sha256('+17755550123'::bytea), 'hex')")
            .fetch_one(&pool)
            .await
            .unwrap();
    assert_eq!(
        mine,
        vec![
            ("email".into(), expected_email),
            ("phone".into(), expected_phone)
        ]
    );

    // Phone removed: its hash goes. Running again changes nothing.
    sqlx::query("update public.profiles set phone = null where id = $1")
        .bind(u)
        .execute(&pool)
        .await
        .unwrap();
    assert_eq!(
        hashes::run(&pool).await.unwrap(),
        hashes::HashReport {
            added: 0,
            removed: 1
        }
    );
    assert_eq!(
        hashes::run(&pool).await.unwrap(),
        hashes::HashReport {
            added: 0,
            removed: 0
        }
    );
}

// ---------- clean-ups ----------

#[tokio::test]
async fn cleanups_remove_old_removed_workouts_and_unconfirmed_accounts() {
    let (pool, _g) = fresh(DB).await;
    let u = user(&pool, None).await;
    for (name, removed) in [
        ("gone", Some(91)),
        ("share link still works", Some(31)),
        ("restorable", Some(2)),
        ("kept", None),
    ] {
        sqlx::query("insert into public.saved_workouts (id, user_id, name, removed_at) values ($1, $2, $3, now() - make_interval(days => $4))")
            .bind(Uuid::new_v4()).bind(u).bind(name).bind(removed).execute(&pool).await.unwrap();
    }
    for (email, confirmed, age) in [
        ("old@x.com", false, 8),
        ("new@x.com", false, 6),
        ("ok@x.com", true, 30),
    ] {
        sqlx::query("insert into auth.users (email, email_confirmed_at, created_at) values ($1, case when $2 then now() end, now() - make_interval(days => $3))")
            .bind(email).bind(confirmed).bind(age).execute(&pool).await.unwrap();
    }
    let report = cleanup::run(&pool).await.unwrap();
    assert_eq!(
        report,
        cleanup::CleanupReport {
            saved_workouts: 1,
            accounts: 1
        }
    );
    let left: Vec<String> =
        sqlx::query_scalar("select name from public.saved_workouts order by name")
            .fetch_all(&pool)
            .await
            .unwrap();
    assert_eq!(left, ["kept", "restorable", "share link still works"]);
    let emails: Vec<Option<String>> = sqlx::query_scalar(
        "select email from auth.users where email like '%@x.com' order by email",
    )
    .fetch_all(&pool)
    .await
    .unwrap();
    assert_eq!(
        emails,
        [Some("new@x.com".to_string()), Some("ok@x.com".to_string())]
    );
}

// ---------- GYM-42.3 RevenueCat events ----------

fn rc(
    name: &str,
    user: Uuid,
    purchased: OffsetDateTime,
    expires: OffsetDateTime,
    event_at: OffsetDateTime,
    id: &str,
) -> Event {
    let body = std::fs::read_to_string(format!(
        "{}/../clients/tests/fixtures/revenuecat/{name}.json",
        env!("CARGO_MANIFEST_DIR")
    ))
    .unwrap()
    .replace("{{USER}}", &user.to_string())
    .replace("{{EVENT_ID}}", id)
    .replace(
        "{{PURCHASED_MS}}",
        &(purchased.unix_timestamp() * 1000).to_string(),
    )
    .replace(
        "{{EXPIRES_MS}}",
        &(expires.unix_timestamp() * 1000).to_string(),
    )
    .replace(
        "{{EVENT_MS}}",
        &(event_at.unix_timestamp() * 1000).to_string(),
    );
    Event::parse(body.as_bytes()).unwrap()
}

#[derive(Debug, sqlx::FromRow)]
struct Plan {
    plan: String,
    billing_period: Option<String>,
    store: Option<String>,
    will_renew: bool,
    ends_at: Option<OffsetDateTime>,
    payment_problem: bool,
}

async fn plan(pool: &PgPool, u: Uuid) -> Plan {
    sqlx::query_as("select plan, billing_period, store, will_renew, ends_at, payment_problem from public.entitlements where user_id = $1")
        .bind(u).fetch_one(pool).await.unwrap()
}

async fn periods(pool: &PgPool, u: Uuid) -> Vec<(OffsetDateTime, Option<OffsetDateTime>)> {
    sqlx::query_as("select started_at, ended_at from public.pro_periods where user_id = $1 order by started_at").bind(u).fetch_all(pool).await.unwrap()
}

fn secs(t: OffsetDateTime) -> i64 {
    t.unix_timestamp()
}

#[tokio::test]
async fn revenuecat_events_drive_the_plan_and_the_periods() {
    let (pool, _g) = fresh(DB).await;
    let settings = BillingSettings::default();
    let u = user(&pool, None).await;
    let t = OffsetDateTime::from_unix_timestamp(now().unix_timestamp()).unwrap();
    let bought = t - days(20);
    let renews = t + days(10);

    let buy = rc("initial_purchase", u, bought, renews, bought, "evt-buy");
    assert_eq!(
        apply_revenuecat_event(&pool, &buy, &settings)
            .await
            .unwrap(),
        Outcome::Applied
    );
    let p = plan(&pool, u).await;
    assert_eq!(
        (
            p.plan.as_str(),
            p.billing_period.as_deref(),
            p.store.as_deref(),
            p.will_renew
        ),
        ("pro", Some("monthly"), Some("app_store"), true)
    );
    assert_eq!(
        periods(&pool, u)
            .await
            .iter()
            .map(|(s, e)| (secs(*s), e.map(secs)))
            .collect::<Vec<_>>(),
        vec![(secs(bought), None)]
    );
    // The same webhook again changes nothing.
    assert_eq!(
        apply_revenuecat_event(&pool, &buy, &settings)
            .await
            .unwrap(),
        Outcome::Duplicate
    );

    // Cancel: Pro to the period end.
    let cancel = rc("cancellation", u, bought, renews, t - days(5), "evt-cancel");
    assert_eq!(
        apply_revenuecat_event(&pool, &cancel, &settings)
            .await
            .unwrap(),
        Outcome::Applied
    );
    let p = plan(&pool, u).await;
    assert_eq!(
        (p.plan.as_str(), p.will_renew, p.ends_at.map(secs)),
        ("pro", false, Some(secs(renews)))
    );
    // Renewal turned back on.
    apply_revenuecat_event(
        &pool,
        &rc(
            "uncancellation",
            u,
            bought,
            renews,
            t - days(4),
            "evt-uncancel",
        ),
        &settings,
    )
    .await
    .unwrap();
    let p = plan(&pool, u).await;
    assert_eq!((p.will_renew, p.ends_at), (true, None));

    // Failed renewal payment: Pro off at once, period closed at that moment.
    let failed_at = t - days(3);
    apply_revenuecat_event(
        &pool,
        &rc("billing_issue", u, bought, renews, failed_at, "evt-billing"),
        &settings,
    )
    .await
    .unwrap();
    let p = plan(&pool, u).await;
    assert_eq!((p.plan.as_str(), p.payment_problem), ("free", true));
    // Paid two days later: Pro again with a new period.
    let paid_at = t - days(1);
    apply_revenuecat_event(
        &pool,
        &rc(
            "renewal",
            u,
            paid_at,
            paid_at + days(30),
            paid_at,
            "evt-renew",
        ),
        &settings,
    )
    .await
    .unwrap();
    let p = plan(&pool, u).await;
    assert_eq!(
        (p.plan.as_str(), p.payment_problem, p.will_renew),
        ("pro", false, true)
    );
    assert_eq!(
        periods(&pool, u)
            .await
            .iter()
            .map(|(s, e)| (secs(*s), e.map(secs)))
            .collect::<Vec<_>>(),
        vec![(secs(bought), Some(secs(failed_at))), (secs(paid_at), None)]
    );

    // A set lifted while the payment had failed is Free; one after the payment is Pro.
    let s = session(&pool, u, t - days(2)).await;
    let gap = set(&pool, u, s, "bench", 100.0, "lb", 5.0, t - days(2)).await;
    let after = set(
        &pool,
        u,
        s,
        "bench",
        100.0,
        "lb",
        5.0,
        t - Duration::hours(1),
    )
    .await;
    stamp::run(&pool).await.unwrap();
    assert_eq!(
        (on_pro(&pool, gap).await, on_pro(&pool, after).await),
        (Some(false), Some(true))
    );

    // A stale expiry for the old period (renewal already moved it on) is ignored.
    let stale = rc(
        "expiration",
        u,
        bought,
        renews - days(20),
        t,
        "evt-stale-expire",
    );
    assert_eq!(
        apply_revenuecat_event(&pool, &stale, &settings)
            .await
            .unwrap(),
        Outcome::Recorded
    );
    assert_eq!(plan(&pool, u).await.plan, "pro");

    // TEST events and other entitlements are only recorded.
    assert_eq!(
        apply_revenuecat_event(
            &pool,
            &rc("test", u, t, t + days(1), t, "evt-test"),
            &settings
        )
        .await
        .unwrap(),
        Outcome::Recorded
    );
    // A refund ends Pro now.
    apply_revenuecat_event(
        &pool,
        &rc("refund", u, paid_at, paid_at + days(365), t, "evt-refund"),
        &settings,
    )
    .await
    .unwrap();
    assert_eq!(plan(&pool, u).await.plan, "free");
    let stored: i64 = sqlx::query_scalar(
        "select count(*) from public.billing_events where processed_at is not null",
    )
    .fetch_one(&pool)
    .await
    .unwrap();
    assert_eq!(stored, 8);
}

#[tokio::test]
async fn revenuecat_purchase_before_the_profile_is_applied_when_sent_again() {
    let (pool, _g) = fresh(DB).await;
    let settings = BillingSettings::default();
    let u = Uuid::new_v4();
    let t = now();
    let buy = rc(
        "initial_purchase",
        u,
        t - days(1),
        t + days(29),
        t - days(1),
        "evt-early",
    );
    assert_eq!(
        apply_revenuecat_event(&pool, &buy, &settings)
            .await
            .unwrap(),
        Outcome::NoProfile
    );
    let kept: Option<Uuid> = sqlx::query_scalar(
        "select user_id from public.billing_events where id = 'evt-early' and processed_at is null",
    )
    .fetch_one(&pool)
    .await
    .unwrap();
    assert_eq!(kept, None);
    // The profile is made; RevenueCat retries (or the app restores) and the event is applied.
    sqlx::query("insert into auth.users (id) values ($1)")
        .bind(u)
        .execute(&pool)
        .await
        .unwrap();
    sqlx::query("insert into public.profiles (id) values ($1)")
        .bind(u)
        .execute(&pool)
        .await
        .unwrap();
    assert_eq!(
        apply_revenuecat_event(&pool, &buy, &settings)
            .await
            .unwrap(),
        Outcome::Applied
    );
    assert_eq!(plan(&pool, u).await.plan, "pro");

    // Sandbox purchases are only recorded when sandbox is off (production).
    let mut sandbox = rc("renewal", u, t, t + days(30), t, "evt-sandbox");
    sandbox.sandbox = true;
    let production = BillingSettings {
        allow_sandbox: false,
        ..BillingSettings::default()
    };
    assert_eq!(
        apply_revenuecat_event(&pool, &sandbox, &production)
            .await
            .unwrap(),
        Outcome::Recorded
    );
}

// ---------- schedule ----------

#[tokio::test]
async fn the_scheduler_takes_every_job() {
    let (pool, _g) = fresh(DB).await;
    let scheduler = gymbro_worker::schedule::build(pool.clone(), Senders::default()).await;
    assert!(scheduler.is_ok());
    for (name, _, _) in gymbro_worker::schedule::JOBS {
        let summary = gymbro_worker::schedule::run_once(name, &pool, &Senders::default())
            .await
            .unwrap();
        assert!(!summary.starts_with("unknown"), "{name}: {summary}");
    }
}
