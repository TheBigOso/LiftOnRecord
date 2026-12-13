//! POST /v1/coach/messages end to end (stream s4): the router with a wiremock Claude, stand-in
//! signing keys, and a local PostgreSQL 16 database built from the REAL migrations (auth stand-in,
//! every file in supabase/migrations in version order, then the catalog seed), as
//! supabase/scripts/db-test.sh does. The database is built once per run as a template
//! (`gym_w2s4_api_tpl`) and each test gets its own copy. GYMBRO_SKIP_DB_TESTS=1 skips them.

use std::sync::Arc;
use std::time::Duration;

use axum::body::Body;
use axum::http::{header, Request, StatusCode};
use axum::Router;
use gymbro_api::{router, AppState, StorageCleaner};
use gymbro_auth::testing::{jwks_json, supabase_claims, TestKey};
use gymbro_auth::{Verifier, VerifierConfig};
use gymbro_clients::claude::{ClaudeClient, ModelConfig};
use gymbro_clients::coach::Coach;
use serde_json::{json, Value};
use sqlx::types::Uuid;
use sqlx::PgPool;
use tower::ServiceExt;
use wiremock::matchers::{body_string_contains, method, path};
use wiremock::{Mock, MockServer, ResponseTemplate};

const JWKS_PATH: &str = "/auth/v1/.well-known/jwks.json";
const TEMPLATE: &str = "gym_w2s4_api_tpl";
const BENCH: &str = "barbell-bench-press";
const ROW: &str = "barbell-bent-over-wide-grip-row";

static TEMPLATE_READY: tokio::sync::OnceCell<()> = tokio::sync::OnceCell::const_new();

fn skip_db() -> bool {
    std::env::var("GYMBRO_SKIP_DB_TESTS").is_ok_and(|v| v == "1")
}

fn server_url() -> String {
    std::env::var("GYMBRO_TEST_SERVER_URL")
        .unwrap_or_else(|_| "postgres://claude:claude@localhost:5432".into())
}

fn repo_file(rel: &str) -> std::path::PathBuf {
    std::path::Path::new(env!("CARGO_MANIFEST_DIR"))
        .join("../../..")
        .join(rel)
}

async fn admin() -> PgPool {
    gymbro_db::connect(&format!("{}/postgres", server_url()), 1)
        .await
        .expect("local Postgres must run (or set GYMBRO_SKIP_DB_TESTS=1)")
}

async fn run(pool: &PgPool, sql: String) {
    sqlx::raw_sql(sqlx::AssertSqlSafe(sql))
        .execute(pool)
        .await
        .unwrap();
}

/// The template: auth stand-in, every migration in version order, the catalog seed.
async fn build_template() {
    let a = admin().await;
    run(
        &a,
        format!("drop database if exists {TEMPLATE} with (force)"),
    )
    .await;
    run(&a, format!("create database {TEMPLATE}")).await;
    a.close().await;
    let pool = gymbro_db::connect(&format!("{}/{TEMPLATE}", server_url()), 1)
        .await
        .unwrap();
    run(
        &pool,
        std::fs::read_to_string(repo_file("supabase/tests/auth-stub.sql")).unwrap(),
    )
    .await;
    let mut files: Vec<(u64, std::path::PathBuf)> =
        std::fs::read_dir(repo_file("supabase/migrations"))
            .unwrap()
            .map(|e| e.unwrap().path())
            .filter(|p| p.extension().is_some_and(|x| x == "sql"))
            .map(|p| {
                let name = p.file_name().unwrap().to_string_lossy().to_string();
                let version: u64 = name.split('_').next().unwrap().parse().unwrap();
                (version, p)
            })
            .collect();
    files.sort();
    for (_, f) in files {
        let sql = std::fs::read_to_string(&f).unwrap();
        sqlx::raw_sql(sqlx::AssertSqlSafe(sql))
            .execute(&pool)
            .await
            .unwrap_or_else(|e| panic!("migration {}: {e}", f.display()));
    }
    run(
        &pool,
        std::fs::read_to_string(repo_file("supabase/scripts/catalog/seed.sql")).unwrap(),
    )
    .await;
    pool.close().await;
}

/// A fresh copy of the template named `gym_w2s4_api_<name>`.
async fn fresh_db(name: &str) -> String {
    TEMPLATE_READY.get_or_init(build_template).await;
    let db = format!("gym_w2s4_api_{name}");
    let a = admin().await;
    run(&a, format!("drop database if exists {db} with (force)")).await;
    // Copies run one at a time: Postgres refuses a template that another copy is reading.
    let mut tries = 0;
    loop {
        let r = sqlx::raw_sql(sqlx::AssertSqlSafe(format!(
            "create database {db} template {TEMPLATE}"
        )))
        .execute(&a)
        .await;
        match r {
            Ok(_) => break,
            Err(e) if tries < 50 => {
                tries += 1;
                let _ = e;
                tokio::time::sleep(Duration::from_millis(100)).await;
            }
            Err(e) => panic!("copy template: {e}"),
        }
    }
    a.close().await;
    format!("{}/{db}", server_url())
}

struct Api {
    app: Router,
    key: TestKey,
    issuer: String,
    pool: PgPool,
    claude: MockServer,
    _keys: MockServer,
}

impl Api {
    fn token(&self, user: Uuid) -> String {
        self.key
            .sign(&supabase_claims(&self.issuer, &user.to_string()))
    }

    async fn send(&self, user: Uuid, body: Value) -> (StatusCode, Value) {
        send(&self.app, &self.token(user), body).await
    }
}

async fn send(app: &Router, token: &str, body: Value) -> (StatusCode, Value) {
    let req = Request::post("/v1/coach/messages")
        .header(header::CONTENT_TYPE, "application/json")
        .header(header::AUTHORIZATION, format!("Bearer {token}"))
        .body(Body::from(body.to_string()))
        .unwrap();
    send_raw(app, req).await
}

async fn send_raw(app: &Router, req: Request<Body>) -> (StatusCode, Value) {
    let resp = app.clone().oneshot(req).await.unwrap();
    let status = resp.status();
    let bytes = axum::body::to_bytes(resp.into_body(), 1 << 20)
        .await
        .unwrap();
    (
        status,
        serde_json::from_slice(&bytes).unwrap_or(Value::Null),
    )
}

async fn api(name: &str) -> Api {
    let url = fresh_db(name).await;
    let keys = MockServer::start().await;
    let key = TestKey::es256("test-es256");
    Mock::given(method("GET"))
        .and(path(JWKS_PATH))
        .respond_with(ResponseTemplate::new(200).set_body_json(jwks_json(&[&key])))
        .mount(&keys)
        .await;
    let issuer = format!("{}/auth/v1", keys.uri());
    let verifier = Verifier::new(VerifierConfig::new(
        format!("{}{JWKS_PATH}", keys.uri()),
        &issuer,
        "authenticated",
    ))
    .unwrap();
    let claude = MockServer::start().await;
    let coach = Coach::new(
        ClaudeClient::new(claude.uri(), "test-key", ModelConfig::default())
            .with_retry_waits(vec![]),
    );
    let db = gymbro_db::connect_lazy(&url, 12).unwrap();
    let state = AppState {
        coach: Some(Arc::new(coach)),
        ..AppState::new(
            Arc::new(verifier),
            db,
            StorageCleaner::new(&keys.uri(), None),
        )
    };
    Api {
        app: router(state, &[]),
        key,
        issuer,
        pool: gymbro_db::connect(&url, 2).await.unwrap(),
        claude,
        _keys: keys,
    }
}

/// An account with a profile (made the way the app does, with create_profile).
async fn user(pool: &PgPool, name: &str) -> Uuid {
    let id = Uuid::new_v4();
    sqlx::query("insert into auth.users (id, email) values ($1, $2)")
        .bind(id)
        .bind(format!("{id}@example.com"))
        .execute(pool)
        .await
        .unwrap();
    let mut tx = pool.begin().await.unwrap();
    sqlx::query("select public.test_as($1)")
        .bind(id)
        .execute(&mut *tx)
        .await
        .unwrap();
    sqlx::query("select public.create_profile($1)")
        .bind(name)
        .execute(&mut *tx)
        .await
        .unwrap();
    tx.commit().await.unwrap();
    id
}

async fn go_pro(pool: &PgPool, user: Uuid) {
    sqlx::query("select public.service_set_entitlement($1, 'pro', 'monthly', 'app_store', true, now() + interval '30 days')")
        .bind(user)
        .execute(pool)
        .await
        .unwrap();
}

async fn pro_user(pool: &PgPool, name: &str) -> Uuid {
    let u = user(pool, name).await;
    go_pro(pool, u).await;
    u
}

/// GYM-289.1: the server-side "everyone is Pro" switch (migration 11600). It starts on in every test database.
async fn pro_for_everyone(pool: &PgPool, on: bool) {
    sqlx::query("select public.service_set_pro_for_everyone($1)")
        .bind(on)
        .execute(pool)
        .await
        .unwrap();
}

fn fixture_reply() -> Value {
    let text = std::fs::read_to_string(repo_file(
        "services/crates/clients/tests/fixtures/claude_coach_reply.json",
    ))
    .unwrap();
    let mut v: Value = serde_json::from_str(&text).unwrap();
    // The fixture's second library id is not in the real catalog; use one that is.
    let t = v["content"][0]["text"]
        .as_str()
        .unwrap()
        .replace("barbell-row", ROW);
    v["content"][0]["text"] = json!(t);
    v
}

fn text_reply(text: &str) -> Value {
    json!({
        "id": "msg_test", "type": "message", "role": "assistant", "model": "claude-sonnet-5-5",
        "content": [{"type": "text", "text": text}], "stop_reason": "end_turn",
        "usage": {"input_tokens": 100, "output_tokens": 10}
    })
}

async fn claude_ok(server: &MockServer, times: u64) {
    Mock::given(method("POST"))
        .and(path("/v1/messages"))
        .respond_with(ResponseTemplate::new(200).set_body_json(text_reply("Rest today.")))
        .expect(times)
        .mount(server)
        .await;
}

fn message(text: &str) -> Value {
    json!({"client_id": Uuid::new_v4(), "message": text})
}

async fn count(pool: &PgPool, sql: &str, user: Uuid) -> i64 {
    sqlx::query_scalar(sqlx::AssertSqlSafe(sql.to_string()))
        .bind(user)
        .fetch_one(pool)
        .await
        .unwrap()
}

async fn used_today(pool: &PgPool, user: Uuid) -> i32 {
    sqlx::query_scalar(
        "select coalesce((select messages from public.coach_usage where user_id = $1 and day = private.today_for($1)), 0)",
    )
    .bind(user)
    .fetch_one(pool)
    .await
    .unwrap()
}

#[tokio::test]
async fn pro_user_gets_a_reply_with_cost_saved_and_only_library_exercises() {
    if skip_db() {
        return;
    }
    let a = api("reply").await;
    let u = pro_user(&a.pool, "Coach Reply").await;
    sqlx::query("insert into public.favorites (user_id, exercise_id) values ($1, $2)")
        .bind(u)
        .bind(ROW)
        .execute(&a.pool)
        .await
        .unwrap();
    // The person's own data goes into the prompt: settings, starred exercise, library ids.
    Mock::given(method("POST"))
        .and(path("/v1/messages"))
        .and(body_string_contains(format!("Starred exercises: {ROW}")))
        .and(body_string_contains("Goal: muscle size. Style: straight."))
        // No workouts yet, so the starred exercise leads the library ids.
        .and(body_string_contains(format!("Library ids: {ROW}, ")))
        .and(body_string_contains("What should I do today?"))
        .respond_with(ResponseTemplate::new(200).set_body_json(fixture_reply()))
        .expect(1)
        .mount(&a.claude)
        .await;
    let client_id = Uuid::new_v4();
    let (status, body) = a
        .send(
            u,
            json!({"client_id": client_id, "message": "  What should I do today?  "}),
        )
        .await;
    assert_eq!(status, StatusCode::OK, "{body}");
    assert!(body["reply"]
        .as_str()
        .unwrap()
        .starts_with("You hit 8 x 135"));
    assert!(!body["reply"].as_str().unwrap().contains("<plan>"));
    assert_eq!(body["messages_left"], 29);
    assert_eq!(body["model"], "claude-sonnet-5-5");
    assert_eq!(body["cost_cents"], 0.9);
    let plan = &body["suggested_plan"];
    assert_eq!(plan["name"], "Your next workout");
    let ids: Vec<&str> = plan["exercises"]
        .as_array()
        .unwrap()
        .iter()
        .map(|e| e["exercise_id"].as_str().unwrap())
        .collect();
    assert_eq!(ids, [BENCH, ROW], "made-up-exercise is dropped");
    assert_eq!(plan["exercises"][0]["weight"], 140.0);
    assert_eq!(plan["exercises"][0]["unit"], "lb");

    // Both turns saved: the person's with its client_id, the reply linked to it with its cost.
    type Row = (
        String,
        Option<Uuid>,
        bool,
        Option<String>,
        Option<i32>,
        Option<i32>,
        Option<f64>,
        String,
    );
    let rows: Vec<Row> = sqlx::query_as(
        "select role, client_id, reply_to is not null, model, tokens_in, tokens_out, cost_cents::float8, id::text
           from public.coach_messages where user_id = $1 order by created_at",
    )
    .bind(u)
    .fetch_all(&a.pool)
    .await
    .unwrap();
    assert_eq!(rows.len(), 2);
    assert_eq!((rows[0].0.as_str(), rows[0].1), ("user", Some(client_id)));
    assert_eq!(
        (
            rows[1].0.as_str(),
            rows[1].2,
            rows[1].3.as_deref(),
            rows[1].4,
            rows[1].5,
            rows[1].6
        ),
        (
            "coach",
            true,
            Some("claude-sonnet-5-5"),
            Some(3000),
            Some(300),
            Some(0.9)
        )
    );
    assert_eq!(body["id"], rows[1].7.as_str());
    let usage: (i32, i64, i64, f64) = sqlx::query_as(
        "select messages, tokens_in, tokens_out, cost_cents::float8 from public.coach_usage where user_id = $1",
    )
    .bind(u)
    .fetch_one(&a.pool)
    .await
    .unwrap();
    assert_eq!(usage, (1, 3000, 300, 0.9), "cost cents saved for the day");
}

#[tokio::test]
async fn free_and_lapsed_users_get_402_with_no_claude_call_and_nothing_saved() {
    if skip_db() {
        return;
    }
    let a = api("free").await;
    // This test is about the Free plan, so the Pro-for-everyone switch (GYM-289.1) is off here.
    pro_for_everyone(&a.pool, false).await;
    claude_ok(&a.claude, 0).await;
    let free = user(&a.pool, "Free Lifter").await;
    let (status, body) = a.send(free, message("hi")).await;
    assert_eq!(status, StatusCode::PAYMENT_REQUIRED, "{body}");
    assert_eq!(body["error"]["code"], "needs_pro");

    let lapsed = pro_user(&a.pool, "Lapsed Lifter").await;
    sqlx::query("select public.service_set_entitlement($1, 'free')")
        .bind(lapsed)
        .execute(&a.pool)
        .await
        .unwrap();
    let (status, body) = a.send(lapsed, message("hi")).await;
    assert_eq!(status, StatusCode::PAYMENT_REQUIRED, "{body}");
    assert_eq!(body["error"]["code"], "needs_pro");

    for u in [free, lapsed] {
        assert_eq!(
            count(
                &a.pool,
                "select count(*) from public.coach_messages where user_id = $1",
                u
            )
            .await,
            0
        );
        assert_eq!(used_today(&a.pool, u).await, 0);
    }
}

#[tokio::test]
async fn free_account_gets_a_reply_while_everyone_is_pro_and_a_402_when_the_switch_is_off() {
    if skip_db() {
        return;
    }
    let a = api("everyone_pro").await;
    // One Claude call is allowed: the one made while the switch is on. The 402 makes none.
    claude_ok(&a.claude, 1).await;
    let free = user(&a.pool, "Free Everyone").await; // never paid: the plan row says Free
    let plan: String =
        sqlx::query_scalar("select plan from public.entitlements where user_id = $1")
            .bind(free)
            .fetch_one(&a.pool)
            .await
            .unwrap();
    assert_eq!(plan, "free");

    // Switch on (the default): the Free account is counted as Pro, gets 30 messages a day.
    let (status, body) = a.send(free, message("hi")).await;
    assert_eq!(status, StatusCode::OK, "{body}");
    assert_eq!(body["messages_left"], 29);
    assert_eq!(used_today(&a.pool, free).await, 1);
    let plan: String =
        sqlx::query_scalar("select plan from public.entitlements where user_id = $1")
            .bind(free)
            .fetch_one(&a.pool)
            .await
            .unwrap();
    assert_eq!(
        plan, "free",
        "the plan row is never rewritten by the switch"
    );

    // Switch off: the very same account is refused again, no Claude call, nothing saved.
    pro_for_everyone(&a.pool, false).await;
    let (status, body) = a.send(free, message("hi again")).await;
    assert_eq!(status, StatusCode::PAYMENT_REQUIRED, "{body}");
    assert_eq!(body["error"]["code"], "needs_pro");
    assert_eq!(used_today(&a.pool, free).await, 1);
}

#[tokio::test]
async fn the_31st_message_is_429_with_no_claude_call() {
    if skip_db() {
        return;
    }
    let a = api("cap").await;
    let u = pro_user(&a.pool, "Cap Lifter").await;
    claude_ok(&a.claude, 2).await;
    for left in [29, 28] {
        let (status, body) = a.send(u, message("go")).await;
        assert_eq!(status, StatusCode::OK, "{body}");
        assert_eq!(body["messages_left"], left);
    }
    // Messages 3 to 30 used (set directly, as 28 more answers would).
    sqlx::query("update public.coach_usage set messages = 30 where user_id = $1")
        .bind(u)
        .execute(&a.pool)
        .await
        .unwrap();
    let (status, body) = a.send(u, message("one more")).await;
    assert_eq!(status, StatusCode::TOO_MANY_REQUESTS, "{body}");
    assert_eq!(body["error"]["code"], "daily_limit");
    assert_eq!(used_today(&a.pool, u).await, 30);
    assert_eq!(
        count(
            &a.pool,
            "select count(*) from public.coach_messages where user_id = $1",
            u
        )
        .await,
        4,
        "the refused message is not saved"
    );
    // wiremock checks on drop that Claude was called exactly twice.
}

#[tokio::test]
async fn the_cap_holds_when_messages_arrive_at_once() {
    if skip_db() {
        return;
    }
    let a = api("race").await;
    let u = pro_user(&a.pool, "Race Lifter").await;
    sqlx::query("insert into public.coach_usage (user_id, day, messages) values ($1, private.today_for($1), 24)")
        .bind(u)
        .execute(&a.pool)
        .await
        .unwrap();
    claude_ok(&a.claude, 6).await;
    let token = a.token(u);
    let mut tasks = Vec::new();
    for n in 0..10 {
        let (app, token) = (a.app.clone(), token.clone());
        tasks.push(tokio::spawn(async move {
            send(&app, &token, message(&format!("m{n}"))).await
        }));
    }
    let mut codes = Vec::new();
    for t in tasks {
        codes.push(t.await.unwrap().0);
    }
    let ok = codes.iter().filter(|s| **s == StatusCode::OK).count();
    let limited = codes
        .iter()
        .filter(|s| **s == StatusCode::TOO_MANY_REQUESTS)
        .count();
    assert_eq!((ok, limited), (6, 4), "{codes:?}");
    assert_eq!(used_today(&a.pool, u).await, 30);
}

#[tokio::test]
async fn claude_down_is_503_coach_busy_and_the_count_is_given_back() {
    if skip_db() {
        return;
    }
    let a = api("down").await;
    let u = pro_user(&a.pool, "Down Lifter").await;
    let down = Mock::given(method("POST"))
        .and(path("/v1/messages"))
        .respond_with(ResponseTemplate::new(529).set_body_json(json!({
            "type": "error", "error": {"type": "overloaded_error", "message": "Overloaded"}
        })))
        .expect(1)
        .mount_as_scoped(&a.claude)
        .await;
    let client_id = Uuid::new_v4();
    let body = json!({"client_id": client_id, "message": "Legs today?"});
    let (status, resp) = a.send(u, body.clone()).await;
    assert_eq!(status, StatusCode::SERVICE_UNAVAILABLE, "{resp}");
    assert_eq!(resp["error"]["code"], "coach_busy");
    assert_eq!(
        resp["error"]["message"],
        "The coach is busy. Try again in a moment."
    );
    assert!(
        !resp.to_string().contains("Overloaded"),
        "detail never sent"
    );
    assert_eq!(used_today(&a.pool, u).await, 0, "count given back");
    assert_eq!(
        count(
            &a.pool,
            "select count(*) from public.coach_messages where user_id = $1",
            u
        )
        .await,
        0,
        "the message is not kept"
    );
    drop(down);

    // Claude is back: the app sends the same message again and it is answered once.
    claude_ok(&a.claude, 1).await;
    let (status, resp) = a.send(u, body).await;
    assert_eq!(status, StatusCode::OK, "{resp}");
    assert_eq!(resp["messages_left"], 29);
}

#[tokio::test]
async fn the_same_client_id_twice_asks_claude_once() {
    if skip_db() {
        return;
    }
    let a = api("twice").await;
    let u = pro_user(&a.pool, "Twice Lifter").await;
    let once = Mock::given(method("POST"))
        .respond_with(ResponseTemplate::new(200).set_body_json(text_reply("Rest today.")))
        .expect(1)
        .mount_as_scoped(&a.claude)
        .await;
    let body = json!({"client_id": Uuid::new_v4(), "message": "Arms?"});
    let (s1, first) = a.send(u, body.clone()).await;
    let (s2, second) = a.send(u, body).await;
    assert_eq!(
        (s1, s2),
        (StatusCode::OK, StatusCode::OK),
        "{first} {second}"
    );
    assert_eq!(first, second, "the saved reply comes back the same");
    assert_eq!(used_today(&a.pool, u).await, 1);
    assert_eq!(
        count(
            &a.pool,
            "select count(*) from public.coach_messages where user_id = $1",
            u
        )
        .await,
        2
    );

    drop(once);

    // Another person using the same id is a different message.
    let other = pro_user(&a.pool, "Other Lifter").await;
    Mock::given(method("POST"))
        .respond_with(ResponseTemplate::new(200).set_body_json(text_reply("Squat.")))
        .expect(1)
        .mount(&a.claude)
        .await;
    let (status, theirs) = a
        .send(
            other,
            json!({"client_id": first_client_id(&a.pool, u).await, "message": "Legs?"}),
        )
        .await;
    assert_eq!(status, StatusCode::OK, "{theirs}");
    assert_ne!(theirs["id"], first["id"]);
}

async fn first_client_id(pool: &PgPool, u: Uuid) -> Uuid {
    sqlx::query_scalar(
        "select client_id from public.coach_messages where user_id = $1 and client_id is not null",
    )
    .bind(u)
    .fetch_one(pool)
    .await
    .unwrap()
}

#[tokio::test]
async fn a_resend_while_answering_is_busy_then_gets_the_saved_reply() {
    if skip_db() {
        return;
    }
    let a = api("inflight").await;
    let u = pro_user(&a.pool, "Slow Lifter").await;
    Mock::given(method("POST"))
        .respond_with(
            ResponseTemplate::new(200)
                .set_body_json(text_reply("Slow answer."))
                .set_delay(Duration::from_millis(800)),
        )
        .expect(1)
        .mount(&a.claude)
        .await;
    let body = json!({"client_id": Uuid::new_v4(), "message": "Back?"});
    let token = a.token(u);
    let (app, t, b) = (a.app.clone(), token.clone(), body.clone());
    let first = tokio::spawn(async move { send(&app, &t, b).await });
    tokio::time::sleep(Duration::from_millis(250)).await;
    let (status, busy) = send(&a.app, &token, body.clone()).await;
    assert_eq!(status, StatusCode::SERVICE_UNAVAILABLE, "{busy}");
    assert_eq!(busy["error"]["code"], "coach_busy");
    let (status, answered) = first.await.unwrap();
    assert_eq!(status, StatusCode::OK, "{answered}");
    let (status, again) = send(&a.app, &token, body).await;
    assert_eq!(status, StatusCode::OK);
    assert_eq!(again["id"], answered["id"]);
    assert_eq!(
        used_today(&a.pool, u).await,
        1,
        "the busy resend was not counted"
    );
}

#[tokio::test]
async fn a_message_left_by_a_stopped_server_is_taken_over_without_a_second_count() {
    if skip_db() {
        return;
    }
    let a = api("abandoned").await;
    let u = pro_user(&a.pool, "Left Lifter").await;
    let client_id = Uuid::new_v4();
    // The server stopped mid-call: the message was saved and counted, no reply.
    sqlx::query("insert into public.coach_usage (user_id, day, messages) values ($1, private.today_for($1), 1)")
        .bind(u)
        .execute(&a.pool)
        .await
        .unwrap();
    sqlx::query(
        "insert into public.coach_messages (user_id, role, body, client_id, created_at)
         values ($1, 'user', 'Push day?', $2, now() - interval '10 minutes')",
    )
    .bind(u)
    .bind(client_id)
    .execute(&a.pool)
    .await
    .unwrap();
    claude_ok(&a.claude, 1).await;
    let (status, body) = a
        .send(u, json!({"client_id": client_id, "message": "Push day?"}))
        .await;
    assert_eq!(status, StatusCode::OK, "{body}");
    assert_eq!(body["messages_left"], 29, "not counted a second time");
    assert_eq!(used_today(&a.pool, u).await, 1);
    assert_eq!(
        count(&a.pool, "select count(*) from public.coach_messages where user_id = $1 and reply_to is not null", u).await,
        1
    );
}

#[tokio::test]
async fn about_and_critique_go_into_the_prompt_and_unknown_ids_are_dropped() {
    if skip_db() {
        return;
    }
    let a = api("about").await;
    let u = pro_user(&a.pool, "About Lifter").await;
    Mock::given(method("POST"))
        .and(body_string_contains(format!(
            "This message is about the exercise {BENCH} ("
        )))
        .and(body_string_contains(
            "This message is about the user's workout named \\\"Push 'A'\\\".",
        ))
        .and(body_string_contains("asked for a critique"))
        .respond_with(ResponseTemplate::new(200).set_body_json(text_reply("Good bench.")))
        .expect(1)
        .mount(&a.claude)
        .await;
    let (status, body) = a
        .send(
            u,
            json!({
                "client_id": Uuid::new_v4(),
                "message": "How did I do?",
                "about": {"exercise_id": BENCH, "workout_name": "Push \"A\"\n"},
                "critique": true
            }),
        )
        .await;
    assert_eq!(status, StatusCode::OK, "{body}");
    assert!(body["suggested_plan"].is_null());

    // An id that is not in the library never reaches the prompt.
    Mock::given(method("POST"))
        .and(body_string_contains("not-a-real-exercise"))
        .respond_with(ResponseTemplate::new(500))
        .expect(0)
        .mount(&a.claude)
        .await;
    Mock::given(method("POST"))
        .respond_with(ResponseTemplate::new(200).set_body_json(text_reply("Ok.")))
        .expect(1)
        .mount(&a.claude)
        .await;
    let (status, body) = a
        .send(
            u,
            json!({"client_id": Uuid::new_v4(), "message": "And this?", "about": {"exercise_id": "not-a-real-exercise"}}),
        )
        .await;
    assert_eq!(status, StatusCode::OK, "{body}");
}

#[tokio::test]
async fn bad_bodies_are_400_and_never_counted() {
    if skip_db() {
        return;
    }
    let a = api("bad").await;
    // Exactly one Claude call in this test: the 2,000 character message at the end.
    Mock::given(method("POST"))
        .respond_with(ResponseTemplate::new(200).set_body_json(text_reply("Long one.")))
        .expect(1)
        .mount(&a.claude)
        .await;
    let u = pro_user(&a.pool, "Bad Lifter").await;
    let cases = [
        json!({"client_id": Uuid::new_v4(), "message": ""}),
        json!({"client_id": Uuid::new_v4(), "message": "   "}),
        json!({"client_id": Uuid::new_v4(), "message": "a".repeat(2001)}),
        json!({"message": "no id"}),
        json!({"client_id": "not-a-uuid", "message": "hi"}),
        json!({"client_id": Uuid::new_v4()}),
    ];
    for c in cases {
        let (status, body) = a.send(u, c.clone()).await;
        assert_eq!(status, StatusCode::BAD_REQUEST, "{c} {body}");
        assert_eq!(body["error"]["code"], "bad_request");
    }
    let req = Request::post("/v1/coach/messages")
        .header(header::CONTENT_TYPE, "application/json")
        .header(header::AUTHORIZATION, format!("Bearer {}", a.token(u)))
        .body(Body::from("not json"))
        .unwrap();
    let (status, body) = send_raw(&a.app, req).await;
    assert_eq!(status, StatusCode::BAD_REQUEST);
    assert_eq!(body["error"]["code"], "bad_request");
    // 2,000 characters exactly is fine.
    let (status, _) = a
        .send(
            u,
            json!({"client_id": Uuid::new_v4(), "message": "é".repeat(2000)}),
        )
        .await;
    assert_eq!(status, StatusCode::OK);
    assert_eq!(used_today(&a.pool, u).await, 1);
}

#[tokio::test]
async fn no_coach_settings_is_503_not_configured() {
    let keys = MockServer::start().await;
    let key = TestKey::es256("k");
    Mock::given(method("GET"))
        .and(path(JWKS_PATH))
        .respond_with(ResponseTemplate::new(200).set_body_json(jwks_json(&[&key])))
        .mount(&keys)
        .await;
    let issuer = format!("{}/auth/v1", keys.uri());
    let verifier = Verifier::new(VerifierConfig::new(
        format!("{}{JWKS_PATH}", keys.uri()),
        &issuer,
        "authenticated",
    ))
    .unwrap();
    let app = router(
        AppState::new(
            Arc::new(verifier),
            gymbro_db::connect_lazy("postgres://nobody:nothing@127.0.0.1:1/none", 1).unwrap(),
            StorageCleaner::new(&keys.uri(), None),
        ),
        &[],
    );
    let token = key.sign(&supabase_claims(
        &issuer,
        "33333333-3333-4333-8333-333333333333",
    ));
    let (status, body) = send(&app, &token, message("hi")).await;
    assert_eq!(status, StatusCode::SERVICE_UNAVAILABLE);
    assert_eq!(body["error"]["code"], "not_configured");
}

// ---------- which library ids the prompt lists (GYM-224: the whole library, within a fixed size) ----------

async fn library(pool: &PgPool, user: Uuid, about: Option<&str>, question: &str) -> Vec<String> {
    let mut conn = pool.acquire().await.unwrap();
    gymbro_clients::coach::library_ids(&mut conn, user, about, question)
        .await
        .unwrap()
}

async fn facts(pool: &PgPool, ids: &[String]) -> Vec<(String, String, String)> {
    sqlx::query_as(
        "select x.id, x.muscle_group, x.equipment from unnest($1::text[]) with ordinality as u(id, n)
           join public.exercises x on x.id = u.id order by u.n",
    )
    .bind(ids)
    .fetch_all(pool)
    .await
    .unwrap()
}

/// The first 400 library ids by name: all the coach could ever see before GYM-224.
async fn first_400(pool: &PgPool) -> std::collections::HashSet<String> {
    sqlx::query_scalar(
        "select id from public.exercises where removed_at is null order by id limit 400",
    )
    .fetch_all(pool)
    .await
    .unwrap()
    .into_iter()
    .collect()
}

/// The checks every list passes: within the fixed size, no id twice, nothing removed.
fn within_size(ids: &[String]) {
    use gymbro_clients::coach::{LIBRARY_CHARS_CAP, LIBRARY_IDS_CAP};
    assert!(
        ids.join(", ").len() <= LIBRARY_CHARS_CAP,
        "{} characters",
        ids.join(", ").len()
    );
    assert!(ids.len() as i64 <= LIBRARY_IDS_CAP);
    assert!(ids.len() > 250, "the size is used: {} ids", ids.len());
    let mut unique = ids.to_vec();
    unique.sort();
    unique.dedup();
    assert_eq!(unique.len(), ids.len(), "no id twice");
}

async fn session(pool: &PgPool, user: Uuid, status: &str) -> Uuid {
    sqlx::query_scalar(
        "insert into public.workout_sessions (user_id, status, day, started_at, finished_at)
         values ($1, $2, current_date, now() - interval '1 hour', case when $2 = 'finished' then now() end)
         returning id",
    )
    .bind(user)
    .bind(status)
    .fetch_one(pool)
    .await
    .unwrap()
}

async fn pick(pool: &PgPool, session: Uuid, user: Uuid, id: &str, pos: i32, ago: &str) {
    sqlx::query(
        "insert into public.session_exercises (session_id, exercise_id, user_id, position, created_at)
         values ($1, $2, $3, $4, now() - $5::interval)",
    )
    .bind(session)
    .bind(id)
    .bind(user)
    .bind(pos)
    .bind(ago)
    .execute(pool)
    .await
    .unwrap();
}

#[tokio::test]
async fn library_ids_put_the_about_exercise_and_its_group_first_then_picks_then_fit_the_goal() {
    if skip_db() {
        return;
    }
    let a = api("library").await;
    let u = user(&a.pool, "Library Lifter").await;
    // Exercises far down the alphabet and not chest, so the old "first 400 by id" never listed them.
    let late: Vec<String> = sqlx::query_scalar(
        "select id from public.exercises where removed_at is null and equipment <> 'Other' and muscle_group <> 'Chest'
          order by id desc limit 3",
    )
    .fetch_all(&a.pool)
    .await
    .unwrap();
    let (picked_old, picked_new, starred) = (&late[0], &late[1], &late[2]);
    // A finished workout (no checked sets, so nothing rests): picks, not today's groups.
    let done = session(&a.pool, u, "finished").await;
    pick(&a.pool, done, u, picked_old, 0, "2 days").await;
    pick(&a.pool, done, u, picked_new, 1, "1 hour").await;
    sqlx::query("insert into public.favorites (user_id, exercise_id) values ($1, $2)")
        .bind(u)
        .bind(starred)
        .execute(&a.pool)
        .await
        .unwrap();
    // A removed exercise never appears, even when it was picked.
    let removed: String = sqlx::query_scalar(
        "update public.exercises set removed_at = now()
          where id = (select id from public.exercises where removed_at is null and muscle_group <> 'Chest'
                        and id <> all($1) order by id desc limit 1)
          returning id",
    )
    .bind(&late)
    .fetch_one(&a.pool)
    .await
    .unwrap();
    pick(&a.pool, done, u, &removed, 5, "1 hour").await;

    let ids = library(&a.pool, u, Some(BENCH), "How is my form?").await;
    within_size(&ids);
    assert_eq!(ids[0], BENCH, "the about exercise first");
    let rows = facts(&a.pool, &ids).await;
    let cap = gymbro_clients::coach::TODAY_GROUPS_CAP as usize;
    assert!(
        rows[1..1 + cap].iter().all(|r| r.1 == "Chest"),
        "then the about exercise's muscle group"
    );
    assert_eq!(
        &ids[1 + cap..4 + cap],
        [picked_new.clone(), picked_old.clone(), starred.clone()],
        "then the newest pick, the older pick and the starred exercise"
    );
    assert!(!ids.contains(&removed), "removed exercises are left out");
    let groups: std::collections::BTreeSet<&str> = rows.iter().map(|r| r.1.as_str()).collect();
    assert_eq!(
        groups.len(),
        7,
        "the rest covers every muscle group: {groups:?}"
    );

    // The goal changes the fill: strength leans on barbells, endurance on body weight.
    let share =
        |rows: &[(String, String, String)], eq: &str| rows.iter().filter(|r| r.2 == eq).count();
    let fresh = user(&a.pool, "Goal Lifter").await;
    sqlx::query("update public.workout_settings set goal = 'strength' where user_id = $1")
        .bind(fresh)
        .execute(&a.pool)
        .await
        .unwrap();
    let strength_ids = library(&a.pool, fresh, None, "").await;
    // Another person's picks and stars never shape this list: it is the same without them.
    for delete in [
        "delete from public.session_exercises where user_id = $1",
        "delete from public.favorites where user_id = $1",
    ] {
        sqlx::query(delete).bind(u).execute(&a.pool).await.unwrap();
    }
    assert_eq!(
        library(&a.pool, fresh, None, "").await,
        strength_ids,
        "no other user's data in the list"
    );
    let strength = facts(&a.pool, &strength_ids).await;
    sqlx::query("update public.workout_settings set goal = 'endurance' where user_id = $1")
        .bind(fresh)
        .execute(&a.pool)
        .await
        .unwrap();
    let endurance = facts(&a.pool, &library(&a.pool, fresh, None, "").await).await;
    assert!(share(&strength, "Barbell") > share(&endurance, "Barbell"));
    assert!(share(&endurance, "Bodyweight") > share(&strength, "Bodyweight"));
    assert_eq!(
        share(&strength, "Other"),
        0,
        "Other equipment only fills last"
    );
    // No history, no question, no about exercise: still the full size, still every group.
    within_size(&strength_ids);
    let g: std::collections::BTreeSet<&str> = strength.iter().map(|r| r.1.as_str()).collect();
    assert_eq!(g.len(), 7);
}

#[tokio::test]
async fn a_question_about_any_muscle_group_lists_that_groups_exercises_from_the_whole_library() {
    if skip_db() {
        return;
    }
    let a = api("question").await;
    let early = first_400(&a.pool).await;
    let cap = gymbro_clients::coach::TODAY_GROUPS_CAP as usize;
    // Ten questions, every group by an everyday nickname, two with equipment, two with two groups.
    let cases: [(&str, &[&str]); 10] = [
        ("What should I do for my pecs?", &["Chest"]),
        ("Best lat exercises?", &["Back"]),
        ("Shoulders today, any ideas?", &["Shoulders"]),
        ("Give me a biceps workout", &["Arms"]),
        ("quads please", &["Legs"]),
        ("glute day", &["Glutes"]),
        ("abs finisher?", &["Core"]),
        ("chest and triceps", &["Chest", "Arms"]),
        ("back and biceps with dumbbells only", &["Back", "Arms"]),
        ("legs with no equipment", &["Legs"]),
    ];
    let mut seen: std::collections::HashSet<String> = std::collections::HashSet::new();
    for (n, (question, groups)) in cases.iter().enumerate() {
        // A person with no history and no workout settings (no equipment set).
        let u = user(&a.pool, &format!("Question Lifter {n}")).await;
        let ids = library(&a.pool, u, None, question).await;
        within_size(&ids);
        let rows = facts(&a.pool, &ids).await;
        assert!(
            rows[..cap].iter().all(|r| groups.contains(&r.1.as_str())),
            "{question}: today's groups come first"
        );
        for g in groups.iter() {
            let in_group = rows[..cap].iter().filter(|r| r.1 == *g).count();
            assert!(
                in_group >= cap / groups.len() - 1,
                "{question}: {g} gets its share ({in_group})"
            );
        }
        let past_400 = rows
            .iter()
            .filter(|r| groups.contains(&r.1.as_str()) && !early.contains(&r.0))
            .count();
        assert!(
            past_400 >= 100,
            "{question}: {past_400} of its exercises sit past the first 400 ids"
        );
        let all: std::collections::BTreeSet<&str> = rows.iter().map(|r| r.1.as_str()).collect();
        assert_eq!(
            all.len(),
            7,
            "{question}: the rest still covers every group"
        );
        seen.extend(ids);
    }
    // Ten people between them see most of the library, not the same first ids.
    assert!(seen.len() >= 1500, "{} different ids", seen.len());

    // Equipment named in the question leads its groups.
    let u = user(&a.pool, "Equipment Lifter").await;
    let any = facts(&a.pool, &library(&a.pool, u, None, "back and biceps").await).await;
    let dumbbells = facts(
        &a.pool,
        &library(&a.pool, u, None, "back and biceps with dumbbells only").await,
    )
    .await;
    let db = |rows: &[(String, String, String)]| {
        rows[..cap].iter().filter(|r| r.2 == "Dumbbell").count()
    };
    assert!(
        db(&dumbbells) > db(&any),
        "{} > {}",
        db(&dumbbells),
        db(&any)
    );
    let bodyweight = facts(
        &a.pool,
        &library(&a.pool, u, None, "legs with no equipment").await,
    )
    .await;
    assert!(
        rows_with(&bodyweight[..20], "Bodyweight") == 20,
        "body weight first"
    );

    // Cardio and Stretching are coming soon: nothing to list for them, so the list is the usual one.
    let usual = library(&a.pool, u, None, "What should I do today?").await;
    assert_eq!(library(&a.pool, u, None, "Any cardio ideas?").await, usual);
    assert_eq!(
        library(&a.pool, u, None, "stretching routine?").await,
        usual
    );
    within_size(&usual);
}

fn rows_with(rows: &[(String, String, String)], equipment: &str) -> usize {
    rows.iter().filter(|r| r.2 == equipment).count()
}

#[tokio::test]
async fn todays_workout_groups_and_the_question_share_the_top_of_the_list() {
    if skip_db() {
        return;
    }
    let a = api("today").await;
    let u = user(&a.pool, "Today Lifter").await;
    let legs: String = sqlx::query_scalar(
        "select id from public.exercises where muscle_group = 'Legs' and removed_at is null order by id desc limit 1",
    )
    .fetch_one(&a.pool)
    .await
    .unwrap();
    let now = session(&a.pool, u, "in_progress").await;
    pick(&a.pool, now, u, &legs, 0, "5 minutes").await;
    let ids = library(&a.pool, u, None, "what about abs?").await;
    within_size(&ids);
    assert_eq!(ids[0], legs, "today's own pick first");
    let rows = facts(&a.pool, &ids).await;
    let cap = gymbro_clients::coach::TODAY_GROUPS_CAP as usize;
    let top = &rows[1..1 + cap];
    assert_eq!(top.iter().filter(|r| r.1 == "Legs").count(), cap / 2);
    assert_eq!(top.iter().filter(|r| r.1 == "Core").count(), cap / 2);

    // A group resting under the 48-hour rule fills last: before, chest is spread through the fill;
    // once trained 3 hours ago, every other group comes before any chest.
    let before = facts(&a.pool, &library(&a.pool, u, None, "").await).await;
    let chest_before = before.iter().filter(|r| r.1 == "Chest").count();
    assert!(chest_before > 20, "{chest_before}");
    trained(&a.pool, u, BENCH, "finished", 3).await;
    let rows = facts(&a.pool, &library(&a.pool, u, None, "").await).await;
    // BENCH itself is a pick now, so look at the fill after it.
    let fill_start = rows.iter().position(|r| r.0 == BENCH).unwrap() + 1;
    let fill = &rows[fill_start..];
    let first_chest = fill
        .iter()
        .position(|r| r.1 == "Chest")
        .unwrap_or(fill.len());
    assert!(
        fill[first_chest..].iter().all(|r| r.1 == "Chest"),
        "chest rests, so it comes after every other group"
    );
    assert!(fill.iter().filter(|r| r.1 == "Chest").count() < chest_before);
}

#[tokio::test]
async fn the_coach_can_suggest_a_late_library_exercise_and_never_one_outside_the_library() {
    if skip_db() {
        return;
    }
    let a = api("wholelib").await;
    let u = pro_user(&a.pool, "Whole Library Lifter").await;
    let early = first_400(&a.pool).await;
    let question = "What can I do for my pecs?";
    let listed = library(&a.pool, u, None, question).await;
    let rows = facts(&a.pool, &listed).await;
    let late = rows
        .iter()
        .find(|r| r.1 == "Chest" && !early.contains(&r.0))
        .map(|r| r.0.clone())
        .expect("a chest exercise past the first 400 ids is listed");
    let plan = format!(
        "Try this.\n<plan>{{\"name\":\"Chest\",\"exercises\":[{{\"exercise_id\":\"{late}\",\"sets\":4,\"reps\":10}},{{\"exercise_id\":\"made-up-chest-press\",\"sets\":3,\"reps\":8}}]}}</plan>"
    );
    Mock::given(method("POST"))
        .and(path("/v1/messages"))
        .and(body_string_contains(late.clone()))
        .respond_with(ResponseTemplate::new(200).set_body_json(text_reply(&plan)))
        .expect(1)
        .mount(&a.claude)
        .await;
    let (status, body) = a.send(u, message(question)).await;
    assert_eq!(status, StatusCode::OK, "{body}");
    let ids: Vec<&str> = body["suggested_plan"]["exercises"]
        .as_array()
        .unwrap()
        .iter()
        .map(|e| e["exercise_id"].as_str().unwrap())
        .collect();
    assert_eq!(
        ids,
        [late.as_str()],
        "the late exercise stays, the made-up one is refused"
    );

    // The prompt's library line is the chosen list, within its size.
    let sent = a.claude.received_requests().await.unwrap();
    let request: Value = serde_json::from_slice(&sent[0].body).unwrap();
    let system = request["system"].as_str().unwrap();
    let line = system
        .lines()
        .find(|l| l.starts_with("Library ids: "))
        .unwrap();
    assert_eq!(line, format!("Library ids: {}.", listed.join(", ")));
    assert!(line.len() <= gymbro_clients::coach::LIBRARY_CHARS_CAP + "Library ids: .".len());
    assert!(!system.contains("coming soon"));

    // A cardio question tells the coach Cardio is coming soon.
    a.claude.reset().await;
    Mock::given(method("POST"))
        .and(body_string_contains(
            "Cardio is coming soon: the library has no exercises for it yet, so say so and do not suggest one.",
        ))
        .respond_with(ResponseTemplate::new(200).set_body_json(text_reply("Cardio is coming soon.")))
        .expect(1)
        .mount(&a.claude)
        .await;
    let (status, body) = a.send(u, message("Any cardio for today?")).await;
    assert_eq!(status, StatusCode::OK, "{body}");
}

/// One workout of `user` with one checked set of `exercise`, lifted `hours_ago` hours ago.
async fn trained(pool: &PgPool, user: Uuid, exercise: &str, status: &str, hours_ago: i32) -> Uuid {
    let session: Uuid = sqlx::query_scalar(
        "insert into public.workout_sessions (user_id, status, day, started_at, finished_at)
         values ($1, $2, current_date, now() - make_interval(hours => $3 + 1),
                 case when $2 = 'finished' then now() - make_interval(hours => $3) end)
         returning id",
    )
    .bind(user)
    .bind(status)
    .bind(hours_ago)
    .fetch_one(pool)
    .await
    .unwrap();
    sqlx::query(
        "insert into public.session_exercises (session_id, exercise_id, user_id, position) values ($1, $2, $3, 0)",
    )
    .bind(session)
    .bind(exercise)
    .bind(user)
    .execute(pool)
    .await
    .unwrap();
    sqlx::query(
        "insert into public.set_logs (id, user_id, session_id, exercise_id, set_number, weight, unit, reps, done, logged_at)
         values ($1, $2, $3, $4, 1, 100, 'lb', 8, true, now() - make_interval(hours => $5))",
    )
    .bind(Uuid::new_v4())
    .bind(user)
    .bind(session)
    .bind(exercise)
    .bind(hours_ago)
    .execute(pool)
    .await
    .unwrap();
    session
}

async fn first_in_group(pool: &PgPool, group: &str) -> String {
    sqlx::query_scalar(
        "select id from public.exercises where muscle_group = $1 and removed_at is null order by id limit 1",
    )
    .bind(group)
    .fetch_one(pool)
    .await
    .unwrap()
}

#[tokio::test]
async fn groups_trained_in_the_last_48_hours_rest_and_leave_the_plan() {
    if skip_db() {
        return;
    }
    let a = api("rest").await;
    let u = pro_user(&a.pool, "Rest Lifter").await;
    let chest: String =
        sqlx::query_scalar("select muscle_group from public.exercises where id = $1")
            .bind(BENCH)
            .fetch_one(&a.pool)
            .await
            .unwrap();
    assert_eq!(chest, "Chest");
    let legs = first_in_group(&a.pool, "Legs").await;
    let shoulders = first_in_group(&a.pool, "Shoulders").await;
    let arms = first_in_group(&a.pool, "Arms").await;
    // Resting: chest finished 20 hours ago, shoulders stopped 30 hours ago.
    trained(&a.pool, u, BENCH, "finished", 20).await;
    trained(&a.pool, u, &shoulders, "stopped", 30).await;
    // Not resting: legs 60 hours ago, back in the workout in progress, arms in a deleted workout,
    // and another person's legs an hour ago.
    trained(&a.pool, u, &legs, "finished", 60).await;
    trained(&a.pool, u, ROW, "in_progress", 1).await;
    let deleted = trained(&a.pool, u, &arms, "finished", 5).await;
    sqlx::query("update public.workout_sessions set deleted_at = now() where id = $1")
        .bind(deleted)
        .execute(&a.pool)
        .await
        .unwrap();
    let other = user(&a.pool, "Other Lifter").await;
    trained(&a.pool, other, &legs, "finished", 1).await;

    let plan = format!(
        "Legs today.\n<plan>{{\"name\":\"Legs\",\"exercises\":[{{\"exercise_id\":\"{BENCH}\",\"sets\":4,\"reps\":8}},{{\"exercise_id\":\"{legs}\",\"sets\":4,\"reps\":8}},{{\"exercise_id\":\"{shoulders}\",\"sets\":3,\"reps\":10}}]}}</plan>"
    );
    Mock::given(method("POST"))
        .and(path("/v1/messages"))
        .and(body_string_contains(
            "trained in the last 48 hours: that group is resting",
        ))
        .and(body_string_contains(
            "Muscle groups trained in the last 48 hours: Chest, Shoulders. They are resting",
        ))
        .respond_with(ResponseTemplate::new(200).set_body_json(text_reply(&plan)))
        .expect(1)
        .mount(&a.claude)
        .await;
    let (status, body) = a.send(u, message("What should I do today?")).await;
    assert_eq!(status, StatusCode::OK, "{body}");
    let ids: Vec<&str> = body["suggested_plan"]["exercises"]
        .as_array()
        .unwrap()
        .iter()
        .map(|e| e["exercise_id"].as_str().unwrap())
        .collect();
    assert_eq!(ids, [legs.as_str()], "chest and shoulders are resting");

    // Someone who has not trained gets "none", and a plan of only resting groups is no plan for u.
    let fresh = pro_user(&a.pool, "Fresh Lifter").await;
    a.claude.reset().await;
    Mock::given(method("POST"))
        .and(body_string_contains(
            "Muscle groups trained in the last 48 hours: none.",
        ))
        .respond_with(ResponseTemplate::new(200).set_body_json(text_reply("Rest today.")))
        .expect(1)
        .mount(&a.claude)
        .await;
    let (status, _) = a.send(fresh, message("What should I do today?")).await;
    assert_eq!(status, StatusCode::OK);
    a.claude.reset().await;
    let only_chest = format!(
        "Bench.\n<plan>{{\"exercises\":[{{\"exercise_id\":\"{BENCH}\",\"sets\":4,\"reps\":8}}]}}</plan>"
    );
    Mock::given(method("POST"))
        .respond_with(ResponseTemplate::new(200).set_body_json(text_reply(&only_chest)))
        .expect(1)
        .mount(&a.claude)
        .await;
    let (status, body) = a.send(u, message("Chest again?")).await;
    assert_eq!(status, StatusCode::OK, "{body}");
    assert!(body["suggested_plan"].is_null(), "{body}");
}
