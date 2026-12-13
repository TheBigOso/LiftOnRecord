//! Shared test setup for the worker and clients tests: a local Postgres database of our own
//! (gym_v6 for the worker, gym_v6_coach for the clients), rebuilt from the fixture schema for every
//! test. Tests that use the database take a lock so they run one at a time.
#![allow(dead_code)]

use sqlx::postgres::PgPoolOptions;
use sqlx::PgPool;
use time::{Duration, OffsetDateTime};
use uuid::Uuid;

pub const FIXTURE: &str = include_str!("../fixture/schema.sql");
/// The real migration that judges an edited set again (batch 3 finding F4), applied on top of the fixture so the
/// tests run the same trigger the database gets. It needs only set_logs.
pub const REJUDGE_MIGRATION: &str =
    include_str!("../../../../../supabase/migrations/11920_set_edit_rejudge.sql");

static LOCK: tokio::sync::Mutex<()> = tokio::sync::Mutex::const_new(());

fn base_url() -> String {
    std::env::var("GYM_TEST_PG")
        .unwrap_or_else(|_| "postgres://claude:claude@localhost:5432".into())
}

/// A fresh fixture schema in `database`. Hold the guard for the whole test.
pub async fn fresh(database: &str) -> (PgPool, tokio::sync::MutexGuard<'static, ()>) {
    let guard = LOCK.lock().await;
    let admin = PgPoolOptions::new()
        .max_connections(1)
        .connect(&format!("{}/postgres", base_url()))
        .await
        .expect("local Postgres on localhost:5432 (user claude)");
    let exists: bool =
        sqlx::query_scalar("select exists (select 1 from pg_database where datname = $1)")
            .bind(database)
            .fetch_one(&admin)
            .await
            .unwrap();
    if !exists {
        // The name is a fixed test constant, never user input.
        let sql = format!("create database {database}");
        sqlx::raw_sql(sqlx::AssertSqlSafe(sql))
            .execute(&admin)
            .await
            .unwrap();
    }
    admin.close().await;
    let pool = PgPoolOptions::new()
        .max_connections(8)
        .connect(&format!("{}/{database}", base_url()))
        .await
        .unwrap();
    sqlx::raw_sql(FIXTURE)
        .execute(&pool)
        .await
        .expect("fixture schema");
    sqlx::raw_sql(REJUDGE_MIGRATION)
        .execute(&pool)
        .await
        .expect("11920 migration");
    (pool, guard)
}

pub fn now() -> OffsetDateTime {
    OffsetDateTime::now_utc()
}

pub fn days(n: i64) -> Duration {
    Duration::days(n)
}

/// An account with a profile. `email` and `phone` are optional.
pub async fn user(pool: &PgPool, email: Option<&str>) -> Uuid {
    let id = Uuid::new_v4();
    sqlx::query("insert into auth.users (id, email, email_confirmed_at) values ($1, $2, now())")
        .bind(id)
        .bind(email)
        .execute(pool)
        .await
        .unwrap();
    sqlx::query("insert into public.profiles (id) values ($1)")
        .bind(id)
        .execute(pool)
        .await
        .unwrap();
    sqlx::query("insert into public.entitlements (user_id) values ($1)")
        .bind(id)
        .execute(pool)
        .await
        .unwrap();
    id
}

/// Pro from `at` (renewing).
pub async fn go_pro(pool: &PgPool, user: Uuid, at: OffsetDateTime) {
    sqlx::query("select public.service_set_entitlement($1, 'pro', 'monthly', 'app_store', true, $2, null, false, $3)")
        .bind(user)
        .bind(at + days(30))
        .bind(at)
        .execute(pool)
        .await
        .unwrap();
}

pub async fn go_free(pool: &PgPool, user: Uuid, at: OffsetDateTime) {
    sqlx::query("select public.service_set_entitlement($1, 'free', null, null, false, null, null, false, $2)")
        .bind(user)
        .bind(at)
        .execute(pool)
        .await
        .unwrap();
}

pub async fn session(pool: &PgPool, user: Uuid, started: OffsetDateTime) -> Uuid {
    let id = Uuid::new_v4();
    sqlx::query("insert into public.workout_sessions (id, user_id, status, started_at) values ($1, $2, 'finished', $3)")
        .bind(id)
        .bind(user)
        .bind(started)
        .execute(pool)
        .await
        .unwrap();
    id
}

/// A checked set.
#[allow(clippy::too_many_arguments)]
pub async fn set(
    pool: &PgPool,
    user: Uuid,
    session: Uuid,
    exercise: &str,
    weight: f64,
    unit: &str,
    reps: f64,
    at: OffsetDateTime,
) -> Uuid {
    sqlx::query(
        "insert into public.session_exercises (session_id, exercise_id, user_id) values ($1, $2, $3) on conflict do nothing",
    )
    .bind(session)
    .bind(exercise)
    .bind(user)
    .execute(pool)
    .await
    .unwrap();
    let id = Uuid::new_v4();
    sqlx::query(
        "insert into public.set_logs (id, user_id, session_id, exercise_id, weight, unit, reps, done, logged_at)
         values ($1, $2, $3, $4, $5::float8::numeric, $6, $7::float8::numeric, true, $8)",
    )
    .bind(id)
    .bind(user)
    .bind(session)
    .bind(exercise)
    .bind(weight)
    .bind(unit)
    .bind(reps)
    .bind(at)
    .execute(pool)
    .await
    .unwrap();
    id
}
