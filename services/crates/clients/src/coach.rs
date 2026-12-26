//! The AI coach on the server (GYM-19.1, GYM-19, GYM-78, GYM-196, GYM-179), behind
//! `POST /v1/coach/messages`.
//!
//! - Pro only, 30 messages a day per user (Ryan, 2026-12-08). The cap lives in the database:
//!   `public.coach_take_message(uid, day)` counts the message before each Claude call (safe when two
//!   arrive at once; the cap is `public.coach_daily_cap`) and raises `pro_only` or `daily_limit`.
//!   A failed Claude call gives its count back and removes the saved message.
//! - A message sent twice is answered once (10200): the person's message is saved with the phone's
//!   `client_id` before Claude is asked, and the reply keeps `reply_to`. A resend with the same
//!   `client_id` gets the saved reply back with no Claude call and no count. A resend while the
//!   first is still being answered is told to try again in a moment ([`CoachError::InFlight`]);
//!   a message left without a reply for [`ABANDONED_AFTER_SECONDS`] (the server stopped mid-call)
//!   is taken over by the resend without counting again.
//! - The day is the person's own day, `private.today_for(uid)` (profiles.time_zone).
//! - After each reply, `public.coach_record_usage(uid, day, in, out, cents)` adds the real token counts
//!   and cost to the day, and the reply row in `coach_messages` keeps that message's own model, tokens
//!   and cost (columns `model`, `tokens_in`, `tokens_out`, `cost_cents`).
//! - It reads the user's goal, style, recent sets, starred exercises and body weight on the server, and
//!   only suggests exercises in the library: any other id in the suggested plan is dropped.
//! - 48-hour rest rule (GYM-19, GYM-19.2): a muscle group trained in a finished or stopped workout in the
//!   last [`REST_HOURS`] hours is named in the prompt as resting, and any exercise of that group is dropped
//!   from the suggested plan, whatever Claude answers ([`resting_groups`], [`allowed_ids`]).
//! - Every database step runs in a short transaction as `service_role` (the service connects as
//!   `gymbro_service`, a member of it; see supabase migration 10010). No transaction stays open
//!   while Claude answers.

use serde::{Deserialize, Serialize};
use sqlx::{PgConnection, PgPool, Postgres, Transaction};
use thiserror::Error;
use time::{Date, Duration, OffsetDateTime};
use uuid::Uuid;

use crate::claude::{ClaudeClient, Message};
use crate::ClientError;

const HISTORY_MESSAGES: i64 = 20;
const MAX_REPLY_TOKENS: u32 = 1200;
/// Longest message a person may send (the app's limit too).
pub const MAX_MESSAGE_CHARS: usize = 2000;
/// Longest workout name passed into the prompt.
const MAX_WORKOUT_NAME_CHARS: usize = 100;
/// A saved message with no reply this old was left behind by a stopped server (a Claude call with
/// its retries ends within about 100 seconds), so a resend may take it over.
pub const ABANDONED_AFTER_SECONDS: i64 = 180;

#[derive(Debug, Error)]
pub enum CoachError {
    #[error("the AI coach is a Pro feature")]
    NotPro,
    #[error("today's messages are used")]
    LimitReached,
    #[error("the message is empty or too long")]
    BadMessage,
    /// The same message (client_id) is being answered right now.
    #[error("this message is still being answered")]
    InFlight,
    /// Claude did not answer (or answered with nothing). The count was given back.
    #[error(transparent)]
    Client(#[from] ClientError),
    #[error("database error: {0}")]
    Db(#[from] sqlx::Error),
}

/// One exercise in the coach's suggested plan (GYM-196: sets, reps and starting weight come along).
/// After [`Coach::ask`] `weight` and `unit` are always set (`0` and the person's unit when the
/// coach left them out), matching the app's `SuggestedPlanExercise`.
#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
pub struct PlanExercise {
    pub exercise_id: String,
    pub sets: f64,
    pub reps: i32,
    #[serde(default)]
    pub weight: Option<f64>,
    #[serde(default)]
    pub unit: Option<String>,
}

/// The proposed next workout on the coach card (GYM-178).
#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
pub struct SuggestedPlan {
    #[serde(default)]
    pub name: String,
    pub exercises: Vec<PlanExercise>,
}

/// What the person's message is about, from the screen they opened the coach on.
#[derive(Debug, Clone, Default, Deserialize, PartialEq, Eq)]
pub struct About {
    #[serde(default)]
    pub exercise_id: Option<String>,
    #[serde(default)]
    pub workout_name: Option<String>,
}

/// One message from the app.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct CoachRequest {
    /// Made on the phone; the same id on a resend.
    pub client_id: Uuid,
    pub message: String,
    pub about: Option<About>,
    /// Opened with Ask AI for a critique (GYM-78).
    pub critique: bool,
}

impl CoachRequest {
    /// A plain message with a fresh client id (tests and tools).
    pub fn new(message: impl Into<String>) -> Self {
        Self {
            client_id: Uuid::new_v4(),
            message: message.into(),
            about: None,
            critique: false,
        }
    }
}

/// True when the message is 1 to 2,000 characters once spaces at the ends are removed.
pub fn message_length_ok(message: &str) -> bool {
    let n = message.trim().chars().count();
    (1..=MAX_MESSAGE_CHARS).contains(&n)
}

#[derive(Debug, Clone, PartialEq)]
pub struct CoachAnswer {
    /// The reply row's id.
    pub message_id: Uuid,
    pub text: String,
    pub suggested_plan: Option<SuggestedPlan>,
    pub model: String,
    pub input_tokens: i64,
    pub output_tokens: i64,
    /// Cost of this answer in millionths of a dollar (10,000 per cent).
    pub cost_microusd: i64,
    pub day: Date,
    pub messages_left: i32,
    /// True when this is the saved reply to a message sent before (no Claude call this time).
    pub repeated: bool,
}

impl CoachAnswer {
    /// Cost in US cents, as the app shows it to developers.
    pub fn cost_cents(&self) -> f64 {
        self.cost_microusd as f64 / 10_000.0
    }
}

#[derive(Debug, Clone)]
pub struct Coach {
    pub claude: ClaudeClient,
}

const SYSTEM: &str = "You are the AI coach in the Lift On Record gym app. Answer in short plain text with numbers. \
Use only the user's data below and only exercises from the library ids listed. \
Never suggest an exercise for a muscle group the user data lists as trained in the last 48 hours: that group is resting. \
If the user mentions pain, an injury or a medical condition, tell them to stop that exercise and see a professional. \
You are not giving medical advice. \
When you suggest a workout, end the answer with one line <plan>{\"name\":\"short workout name\",\"exercises\":[{\"exercise_id\":\"id\",\"sets\":4,\"reps\":10,\"weight\":135,\"unit\":\"lb\"}]}</plan>.";

type ServiceTx = Transaction<'static, Postgres>;

/// A short transaction with the service's rights (`service_role`, which row level security lets
/// through). `set local` ends with the transaction, so a pooled connection never keeps it.
async fn service_tx(pool: &PgPool) -> Result<ServiceTx, sqlx::Error> {
    let mut tx = pool.begin().await?;
    sqlx::query("set local role service_role")
        .execute(&mut *tx)
        .await?;
    Ok(tx)
}

/// How the person's message was saved.
enum Saved {
    /// Saved now and counted: ask Claude. `left` is what remains today.
    New { id: Uuid, left: i32 },
    /// Saved before and already answered.
    Answered(CoachAnswer),
    /// Saved before, left without a reply by a stopped server: ask Claude without counting again.
    TakenOver { id: Uuid },
}

impl Coach {
    pub fn new(claude: ClaudeClient) -> Self {
        Self { claude }
    }

    pub fn from_env() -> Result<Self, ClientError> {
        Ok(Self::new(ClaudeClient::from_env()?))
    }

    /// Answers one message from a Pro user, within the daily cap, once per `client_id`.
    pub async fn ask(
        &self,
        pool: &PgPool,
        user_id: Uuid,
        request: &CoachRequest,
    ) -> Result<CoachAnswer, CoachError> {
        let text = request.message.trim();
        if !message_length_ok(text) {
            return Err(CoachError::BadMessage);
        }
        let (day, saved) = save_message(pool, user_id, request.client_id, text).await?;
        let (message_id, counted_left) = match saved {
            Saved::Answered(answer) => return Ok(answer),
            Saved::New { id, left } => (id, Some(left)),
            Saved::TakenOver { id } => (id, None),
        };

        let (reply, plan) = match self.call(pool, user_id, message_id, text, request).await {
            Ok(ok) => ok,
            Err(e) => {
                give_back(pool, user_id, message_id, day).await?;
                return Err(e);
            }
        };

        let cost = reply.cost_microusd;
        let mut tx = service_tx(pool).await?;
        let reply_id = Uuid::new_v4();
        sqlx::query(
            "insert into public.coach_messages
               (id, user_id, role, body, suggested_plan, model, tokens_in, tokens_out, cost_cents, reply_to, created_at)
             values ($1, $2, 'coach', $3, $4, $5, $6, $7, $8::numeric / 10000,
                     (select m.id from public.coach_messages m where m.id = $9),
                     clock_timestamp())",
        )
        .bind(reply_id)
        .bind(user_id)
        .bind(&reply.text)
        .bind(plan.as_ref().map(|p| serde_json::to_value(p).expect("plan serializes")))
        .bind(&reply.model)
        .bind(reply.input_tokens)
        .bind(reply.output_tokens)
        .bind(cost)
        .bind(message_id)
        .execute(&mut *tx)
        .await?;
        sqlx::query("select public.coach_record_usage($1, $2, $3, $4, $5::numeric / 10000)")
            .bind(user_id)
            .bind(day)
            .bind(reply.input_tokens)
            .bind(reply.output_tokens)
            .bind(cost)
            .execute(&mut *tx)
            .await?;
        let messages_left = match counted_left {
            Some(left) => left,
            None => messages_left(&mut tx, user_id, day).await?,
        };
        tx.commit().await?;

        Ok(CoachAnswer {
            message_id: reply_id,
            text: reply.text,
            suggested_plan: plan,
            model: reply.model,
            input_tokens: reply.input_tokens,
            output_tokens: reply.output_tokens,
            cost_microusd: cost,
            day,
            messages_left,
            repeated: false,
        })
    }

    async fn call(
        &self,
        pool: &PgPool,
        user_id: Uuid,
        message_id: Uuid,
        text: &str,
        request: &CoachRequest,
    ) -> Result<(crate::claude::Reply, Option<SuggestedPlan>), CoachError> {
        let (system, messages, unit, resting) = {
            let mut tx = service_tx(pool).await?;
            let mut context = user_context(&mut tx, user_id).await?;
            let about_exercise = request
                .about
                .as_ref()
                .and_then(|a| a.exercise_id.as_deref());
            let library = library_ids(&mut tx, user_id, about_exercise).await?;
            context.push_str(&format!("\nLibrary ids: {}.", library.join(", ")));
            let resting = resting_groups_now(&mut tx, user_id).await?;
            context.push('\n');
            context.push_str(&rest_rule_line(&resting));
            let this_message =
                message_context(&mut tx, request.about.as_ref(), request.critique).await?;
            let unit = user_unit(&mut tx, user_id).await?;
            let mut messages = history(&mut tx, user_id, message_id).await?;
            tx.commit().await?;
            push_turn(&mut messages, Message::user(text));
            let mut system = format!("{SYSTEM}\n\n{context}");
            if !this_message.is_empty() {
                system.push_str("\n\n");
                system.push_str(&this_message);
            }
            (system, messages, unit, resting)
        };
        let mut reply = self
            .claude
            .send(&system, &messages, MAX_REPLY_TOKENS)
            .await?;
        let (clean, plan) = split_plan(&reply.text);
        if clean.is_empty() {
            return Err(CoachError::Client(ClientError::Decode {
                service: "Claude",
                reason: "the reply had no text".into(),
            }));
        }
        reply.text = clean.chars().take(8000).collect();
        let plan = match plan {
            Some(p) => {
                let mut tx = service_tx(pool).await?;
                let kept = keep_library_exercises(&mut tx, p, &unit, &resting).await?;
                tx.commit().await?;
                kept
            }
            None => None,
        };
        Ok((reply, plan))
    }
}

/// Saves the person's message under its client id and counts it, all in one transaction (a refusal
/// leaves nothing saved). A resend finds the saved message instead.
async fn save_message(
    pool: &PgPool,
    user_id: Uuid,
    client_id: Uuid,
    text: &str,
) -> Result<(Date, Saved), CoachError> {
    let mut tx = service_tx(pool).await?;
    let day: Date = sqlx::query_scalar("select private.today_for($1)")
        .bind(user_id)
        .fetch_one(&mut *tx)
        .await?;
    let new_id: Option<Uuid> = sqlx::query_scalar(
        "insert into public.coach_messages (id, user_id, role, body, client_id, created_at)
         values ($1, $2, 'user', $3, $4, clock_timestamp())
         on conflict (user_id, client_id) where client_id is not null do nothing
         returning id",
    )
    .bind(Uuid::new_v4())
    .bind(user_id)
    .bind(text)
    .bind(client_id)
    .fetch_optional(&mut *tx)
    .await?;
    if let Some(id) = new_id {
        let left = take_message(&mut tx, user_id, day).await?;
        tx.commit().await?;
        return Ok((day, Saved::New { id, left }));
    }

    // Sent before: answered already, still being answered, or left behind.
    let (id, abandoned): (Uuid, bool) = sqlx::query_as(
        "select id, created_at < clock_timestamp() - make_interval(secs => $3)
           from public.coach_messages where user_id = $1 and client_id = $2",
    )
    .bind(user_id)
    .bind(client_id)
    .bind(ABANDONED_AFTER_SECONDS as f64)
    .fetch_one(&mut *tx)
    .await?;
    if let Some(answer) = saved_reply(&mut tx, user_id, id, day).await? {
        tx.commit().await?;
        return Ok((day, Saved::Answered(answer)));
    }
    if !abandoned {
        return Err(CoachError::InFlight);
    }
    // Take it over: only one resend wins (the row's time moves forward).
    let claimed = sqlx::query(
        "update public.coach_messages set created_at = clock_timestamp()
          where id = $1 and created_at < clock_timestamp() - make_interval(secs => $2)",
    )
    .bind(id)
    .bind(ABANDONED_AFTER_SECONDS as f64)
    .execute(&mut *tx)
    .await?
    .rows_affected();
    tx.commit().await?;
    if claimed == 1 {
        Ok((day, Saved::TakenOver { id }))
    } else {
        Err(CoachError::InFlight)
    }
}

type ReplyRow = (
    Uuid,
    String,
    Option<serde_json::Value>,
    Option<String>,
    Option<i32>,
    Option<i32>,
    Option<i64>,
);

/// The reply already saved for the person's message, if there is one.
async fn saved_reply(
    conn: &mut PgConnection,
    user_id: Uuid,
    message_id: Uuid,
    day: Date,
) -> Result<Option<CoachAnswer>, sqlx::Error> {
    let row: Option<ReplyRow> = sqlx::query_as(
        "select id, body, suggested_plan, model, tokens_in, tokens_out, (cost_cents * 10000)::bigint
           from public.coach_messages
          where user_id = $1 and reply_to = $2 and role = 'coach'
          order by created_at limit 1",
    )
    .bind(user_id)
    .bind(message_id)
    .fetch_optional(&mut *conn)
    .await?;
    let Some((id, text, plan, model, tokens_in, tokens_out, cost)) = row else {
        return Ok(None);
    };
    let left = messages_left(conn, user_id, day).await?;
    Ok(Some(CoachAnswer {
        message_id: id,
        text,
        suggested_plan: plan.and_then(|p| serde_json::from_value(p).ok()),
        model: model.unwrap_or_default(),
        input_tokens: tokens_in.unwrap_or(0).into(),
        output_tokens: tokens_out.unwrap_or(0).into(),
        cost_microusd: cost.unwrap_or(0),
        day,
        messages_left: left,
        repeated: true,
    }))
}

/// Messages left today, without counting one.
async fn messages_left(
    conn: &mut PgConnection,
    user_id: Uuid,
    day: Date,
) -> Result<i32, sqlx::Error> {
    sqlx::query_scalar(
        "select greatest(public.coach_daily_cap($1)
                         - coalesce((select u.messages from public.coach_usage u where u.user_id = $1 and u.day = $2), 0), 0)",
    )
    .bind(user_id)
    .bind(day)
    .fetch_one(conn)
    .await
}

/// Counts one of today's messages with `public.coach_take_message`; returns how many are left.
async fn take_message(
    conn: &mut PgConnection,
    user_id: Uuid,
    day: Date,
) -> Result<i32, CoachError> {
    let result: Result<i32, sqlx::Error> =
        sqlx::query_scalar("select public.coach_take_message($1, $2)")
            .bind(user_id)
            .bind(day)
            .fetch_one(conn)
            .await;
    match result {
        Ok(left) => Ok(left),
        Err(sqlx::Error::Database(e)) if e.message() == "pro_only" => Err(CoachError::NotPro),
        Err(sqlx::Error::Database(e)) if e.message() == "daily_limit" => {
            Err(CoachError::LimitReached)
        }
        Err(e) => Err(e.into()),
    }
}

/// Gives back a message that never got a reply: removes it (so a resend asks again) and returns
/// its count to the day.
async fn give_back(
    pool: &PgPool,
    user_id: Uuid,
    message_id: Uuid,
    day: Date,
) -> Result<(), sqlx::Error> {
    let mut tx = service_tx(pool).await?;
    sqlx::query("delete from public.coach_messages where id = $1 and user_id = $2")
        .bind(message_id)
        .bind(user_id)
        .execute(&mut *tx)
        .await?;
    sqlx::query(
        "update public.coach_usage set messages = greatest(messages - 1, 0) where user_id = $1 and day = $2",
    )
    .bind(user_id)
    .bind(day)
    .execute(&mut *tx)
    .await?;
    tx.commit().await
}

/// Adds a turn, joining it to the last one when both are from the same side (the Messages API
/// wants the turns to take sides in order).
fn push_turn(messages: &mut Vec<Message>, turn: Message) {
    match messages.last_mut() {
        Some(last) if last.role == turn.role => {
            last.content.push_str("\n\n");
            last.content.push_str(&turn.content);
        }
        _ => messages.push(turn),
    }
}

/// The last messages of the conversation, oldest first, so the coach remembers earlier chats.
/// Leaves out the message being answered now.
async fn history(
    conn: &mut PgConnection,
    user_id: Uuid,
    current: Uuid,
) -> Result<Vec<Message>, sqlx::Error> {
    let rows: Vec<(String, String)> = sqlx::query_as(
        "select role, body from (
           select role, body, created_at from public.coach_messages
            where user_id = $1 and role in ('user', 'coach') and id <> $3
            order by created_at desc limit $2) recent
         order by created_at",
    )
    .bind(user_id)
    .bind(HISTORY_MESSAGES)
    .bind(current)
    .fetch_all(conn)
    .await?;
    let mut messages: Vec<Message> = Vec::new();
    for (role, content) in rows {
        let turn = if role == "coach" {
            Message::assistant(content)
        } else {
            Message::user(content)
        };
        push_turn(&mut messages, turn);
    }
    // The Messages API wants the first message from the user.
    while messages.first().is_some_and(|m| m.role != "user") {
        messages.remove(0);
    }
    Ok(messages)
}

/// The person's weight unit (workout settings), `lb` when unset.
async fn user_unit(conn: &mut PgConnection, user_id: Uuid) -> Result<String, sqlx::Error> {
    let unit: Option<String> =
        sqlx::query_scalar("select units from public.workout_settings where user_id = $1")
            .bind(user_id)
            .fetch_optional(conn)
            .await?;
    Ok(unit.unwrap_or_else(|| "lb".into()))
}

/// What this one message is about (the exercise or workout the coach was opened from, or a
/// critique), as plain lines for the system prompt. An exercise id not in the library is left out.
async fn message_context(
    conn: &mut PgConnection,
    about: Option<&About>,
    critique: bool,
) -> Result<String, sqlx::Error> {
    let mut lines = Vec::new();
    if let Some(id) = about.and_then(|a| a.exercise_id.as_deref()) {
        let name: Option<String> = sqlx::query_scalar(
            "select name from public.exercises where id = $1 and removed_at is null",
        )
        .bind(id.trim())
        .fetch_optional(&mut *conn)
        .await?;
        if let Some(name) = name {
            lines.push(format!(
                "This message is about the exercise {} ({}).",
                id.trim(),
                one_line(&name, MAX_WORKOUT_NAME_CHARS)
            ));
        }
    }
    if let Some(workout) = about.and_then(|a| a.workout_name.as_deref()) {
        let workout = one_line(workout, MAX_WORKOUT_NAME_CHARS);
        if !workout.is_empty() {
            lines.push(format!(
                "This message is about the user's workout named \"{workout}\"."
            ));
        }
    }
    if critique {
        lines.push(
            "The user asked for a critique of the workout they just did: name one thing they did well \
             and one thing to change next time, with numbers from their sets."
                .to_string(),
        );
    }
    Ok(lines.join("\n"))
}

/// Text on one line with no control characters, quotes turned to single quotes, at most `max`
/// characters.
fn one_line(text: &str, max: usize) -> String {
    text.chars()
        .map(|c| match c {
            '"' => '\'',
            c if c.is_control() => ' ',
            c => c,
        })
        .collect::<String>()
        .split_whitespace()
        .collect::<Vec<_>>()
        .join(" ")
        .chars()
        .take(max)
        .collect()
}

/// The user's own data, read on the server, as short plain lines for the system prompt.
pub async fn user_context(conn: &mut PgConnection, user_id: Uuid) -> Result<String, sqlx::Error> {
    let mut lines = vec!["User data:".to_string()];
    let settings: Option<(Option<String>, Option<String>, Option<String>)> =
        sqlx::query_as("select goal, style, units from public.workout_settings where user_id = $1")
            .bind(user_id)
            .fetch_optional(&mut *conn)
            .await?;
    if let Some((goal, style, units)) = settings {
        lines.push(format!(
            "Goal: {}. Style: {}. Units: {}.",
            goal.unwrap_or_else(|| "muscle_size".into())
                .replace('_', " "),
            style.unwrap_or_else(|| "straight".into()).replace('_', " "),
            units.unwrap_or_else(|| "lb".into())
        ));
    }
    let weight: Option<(String, String)> = sqlx::query_as(
        "select weight::text, unit from public.body_weight_logs
          where user_id = $1 order by logged_at desc limit 1",
    )
    .bind(user_id)
    .fetch_optional(&mut *conn)
    .await?;
    if let Some((w, unit)) = weight {
        lines.push(format!("Body weight: {w} {unit}."));
    }
    let favorites: Vec<String> = sqlx::query_scalar(
        "select exercise_id from public.favorites where user_id = $1 and deleted_at is null order by exercise_id limit 30",
    )
    .bind(user_id)
    .fetch_all(&mut *conn)
    .await?;
    if !favorites.is_empty() {
        lines.push(format!("Starred exercises: {}.", favorites.join(", ")));
    }
    let recent: Vec<(String, String, String, i64, String)> = sqlx::query_as(
        "select d.exercise_id, to_char(max(d.logged_at), 'YYYY-MM-DD'),
                round(max(public.training_convert(d.weight, d.unit, 'kg')), 1)::text, count(*), 'kg'::text
           from public.set_logs d
           join public.workout_sessions w on w.id = d.session_id
           join public.session_exercises e on e.session_id = d.session_id and e.exercise_id = d.exercise_id
          where d.user_id = $1 and d.done and d.deleted_at is null and w.deleted_at is null and e.deleted_at is null
            and w.status in ('in_progress', 'finished', 'stopped') and d.logged_at > now() - interval '30 days'
          group by d.exercise_id order by max(d.logged_at) desc limit 25",
    )
    .bind(user_id)
    .fetch_all(&mut *conn)
    .await?;
    for (exercise, day, top, sets, unit) in recent {
        lines.push(format!(
            "{exercise}: last {day}, top set {top} {unit}, {sets} sets in 30 days."
        ));
    }
    Ok(lines.join("\n"))
}

/// The most library ids the prompt lists.
pub const LIBRARY_IDS_CAP: i64 = 400;
/// The most ids from the about exercise's muscle group (after the person's own picks).
pub const ABOUT_GROUP_CAP: i64 = 120;

/// Equipment and exercise types that suit a goal, best first: (equipment, type patterns).
fn goal_preferences(goal: &str) -> (Vec<&'static str>, Vec<&'static str>) {
    match goal {
        "strength" | "one_rep_max" => (
            vec!["Barbell", "Dumbbell", "Machine"],
            vec!["%strength%", "%power%"],
        ),
        "endurance" | "hiit" => (
            vec!["Bodyweight", "Cable", "Dumbbell"],
            vec!["%plyometric%", "%conditioning%", "%cardio%"],
        ),
        _ => (
            vec!["Dumbbell", "Cable", "Machine", "Barbell"],
            vec!["%strength%"],
        ),
    }
}

/// The library ids the coach may suggest from, at most [`LIBRARY_IDS_CAP`], chosen for this person
/// and message rather than the first ids by name. In this order:
/// 1. exercises the person picked in a workout in the last 90 days (newest first, up to 100), then
///    their starred ones (up to 50);
/// 2. the exercise the message is about, then up to [`ABOUT_GROUP_CAP`] of its muscle group;
/// 3. the rest, spread over every muscle group in turn, best fit first: equipment the person has
///    used, equipment and types that suit their goal (workout settings, muscle size when unset),
///    rows with a difficulty (curated), and "Other" equipment last.
///
/// Removed exercises never appear. Plan ids are still checked against the whole library after the
/// reply ([`keep_library_exercises`]).
pub async fn library_ids(
    conn: &mut PgConnection,
    user_id: Uuid,
    about_exercise: Option<&str>,
) -> Result<Vec<String>, sqlx::Error> {
    let goal: Option<String> =
        sqlx::query_scalar("select goal from public.workout_settings where user_id = $1")
            .bind(user_id)
            .fetch_optional(&mut *conn)
            .await?;
    let (equipment, types) = goal_preferences(goal.as_deref().unwrap_or("muscle_size"));
    sqlx::query_scalar(
        "with picked as (
           select se.exercise_id as id, max(se.created_at) as at
             from public.session_exercises se
            where se.user_id = $1 and se.deleted_at is null and se.created_at > now() - interval '90 days'
            group by se.exercise_id order by max(se.created_at) desc limit 100
         ), starred as (
           select f.exercise_id as id from public.favorites f
            where f.user_id = $1 and f.deleted_at is null order by f.created_at desc limit 50
         ), used_equipment as (
           select distinct x.equipment from public.exercises x
            where x.equipment <> 'Other' and x.id in (select id from picked union select id from starred)
         ), about as (
           select x.id, x.muscle_group from public.exercises x where x.id = $2 and x.removed_at is null
         ), scored as (
           select l.id, l.muscle_group,
                  case when l.id in (select id from picked) then 0
                       when l.id in (select id from starred) then 1
                       when l.id in (select id from about) then 2
                       when l.muscle_group in (select muscle_group from about) then 3
                       else 4 end as tier,
                  coalesce((select p.at from picked p where p.id = l.id), '-infinity') as picked_at,
                  (case when l.equipment in (select equipment from used_equipment) then 3 else 0 end
                   + case when l.equipment = any($3) then 2 else 0 end
                   + case when coalesce(l.type, '') ilike any($4) then 1 else 0 end
                   + case when l.difficulty is not null then 1 else 0 end
                   - case when l.equipment = 'Other' then 3 else 0 end) as fit
             from public.exercises l
            where l.removed_at is null
         ), ranked as (
           select s.*, row_number() over (partition by s.tier, s.muscle_group order by s.fit desc, s.id) as rn
             from scored s
         )
         select id from ranked
          where tier <> 3 or rn <= $5
          order by tier, picked_at desc, case when tier = 4 then rn end, fit desc, id
          limit $6",
    )
    .bind(user_id)
    .bind(about_exercise.map(str::trim).unwrap_or(""))
    .bind(&equipment)
    .bind(&types)
    .bind(ABOUT_GROUP_CAP)
    .bind(LIBRARY_IDS_CAP)
    .fetch_all(conn)
    .await
}

/// Splits the `<plan>...</plan>` line from the reply text.
pub fn split_plan(text: &str) -> (String, Option<SuggestedPlan>) {
    let (Some(start), Some(end)) = (text.find("<plan>"), text.find("</plan>")) else {
        return (text.trim().to_string(), None);
    };
    if end < start {
        return (text.trim().to_string(), None);
    }
    let plan = serde_json::from_str::<SuggestedPlan>(&text[start + 6..end]).ok();
    let clean = format!("{}{}", &text[..start], &text[end + 7..]);
    (clean.trim().to_string(), plan)
}

/// Drops any exercise not in the library (or removed from it), any exercise of a muscle group that
/// is resting (the 48-hour rule), and any numbers outside the app's limits (sets 0.5 to 10, reps 1
/// to 999, weight up to 9,999, unit lb or kg), then fills the blanks: no weight is 0, no unit is the
/// person's unit, no name is "Your next workout".
async fn keep_library_exercises(
    conn: &mut PgConnection,
    plan: SuggestedPlan,
    unit: &str,
    resting: &[String],
) -> Result<Option<SuggestedPlan>, sqlx::Error> {
    let ids: Vec<String> = plan
        .exercises
        .iter()
        .map(|e| e.exercise_id.clone())
        .collect();
    let known: Vec<(String, String)> = sqlx::query_as(
        "select id, muscle_group from public.exercises where id = any($1) and removed_at is null",
    )
    .bind(&ids)
    .fetch_all(conn)
    .await?;
    Ok(tidy_plan(plan, &allowed_ids(known, resting), unit))
}

/// How long a trained muscle group rests before the coach suggests it again (GYM-19: "avoids muscle
/// groups trained in the last 48 hours").
pub const REST_HOURS: i64 = 48;

/// The seven everyday muscle groups the rest rule is about, in app order. Cardio and Stretching are
/// not muscle groups and never rest.
pub const RESTING_GROUP_NAMES: [&str; 7] = [
    "Chest",
    "Back",
    "Shoulders",
    "Arms",
    "Legs",
    "Glutes",
    "Core",
];

/// The muscle groups still resting at `now`, in app order, from each group's last checked set:
/// a group trained less than [`REST_HOURS`] hours before `now` rests; at exactly 48 hours it is
/// free again. A set stamped after `now` (a phone clock ahead) counts as just trained.
pub fn resting_groups(
    last_trained: &[(String, OffsetDateTime)],
    now: OffsetDateTime,
) -> Vec<String> {
    let rest = Duration::hours(REST_HOURS);
    RESTING_GROUP_NAMES
        .iter()
        .copied()
        .filter(|&name| {
            last_trained
                .iter()
                .any(|(group, at)| group == name && now - *at < rest)
        })
        .map(String::from)
        .collect()
}

/// The prompt line that tells the coach which muscle groups rest.
pub fn rest_rule_line(resting: &[String]) -> String {
    if resting.is_empty() {
        "Muscle groups trained in the last 48 hours: none.".to_string()
    } else {
        format!(
            "Muscle groups trained in the last 48 hours: {}. They are resting: do not suggest exercises for them.",
            resting.join(", ")
        )
    }
}

/// The plan exercise ids that may stay: known library ids (id, muscle group) whose group is not
/// resting.
pub fn allowed_ids(known: Vec<(String, String)>, resting: &[String]) -> Vec<String> {
    known
        .into_iter()
        .filter(|(_, group)| !resting.contains(group))
        .map(|(id, _)| id)
        .collect()
}

/// The person's resting muscle groups, read on the server: each group's last checked set in a
/// workout that is over (finished or stopped), so a workout in progress does not stop the coach from
/// adding to it. Deleted sets, workouts and exercises taken out of a workout do not count.
async fn resting_groups_now(
    conn: &mut PgConnection,
    user_id: Uuid,
) -> Result<Vec<String>, sqlx::Error> {
    let now: OffsetDateTime = sqlx::query_scalar("select now()")
        .fetch_one(&mut *conn)
        .await?;
    let last_trained: Vec<(String, OffsetDateTime)> = sqlx::query_as(
        "select x.muscle_group, max(d.logged_at)
           from public.set_logs d
           join public.workout_sessions w on w.id = d.session_id
           join public.session_exercises e on e.session_id = d.session_id and e.exercise_id = d.exercise_id
           join public.exercises x on x.id = d.exercise_id
          where d.user_id = $1 and d.done and d.deleted_at is null and w.deleted_at is null
            and e.deleted_at is null and w.status in ('finished', 'stopped')
            and d.logged_at > now() - make_interval(hours => $2)
          group by x.muscle_group",
    )
    .bind(user_id)
    .bind(REST_HOURS as i32)
    .fetch_all(conn)
    .await?;
    Ok(resting_groups(&last_trained, now))
}

/// The checks of [`keep_library_exercises`] once the known library ids are read.
fn tidy_plan(plan: SuggestedPlan, known: &[String], unit: &str) -> Option<SuggestedPlan> {
    let exercises: Vec<PlanExercise> = plan
        .exercises
        .into_iter()
        .filter(|e| known.contains(&e.exercise_id))
        .filter(|e| (0.5..=10.0).contains(&e.sets) && (1..=999).contains(&e.reps))
        .filter(|e| e.weight.is_none_or(|w| (0.0..=9999.0).contains(&w)))
        .filter(|e| e.unit.as_deref().is_none_or(|u| u == "lb" || u == "kg"))
        .map(|e| PlanExercise {
            weight: Some(e.weight.unwrap_or(0.0)),
            unit: Some(e.unit.unwrap_or_else(|| unit.to_string())),
            ..e
        })
        .collect();
    let name = one_line(&plan.name, 60);
    let name = if name.is_empty() {
        "Your next workout".to_string()
    } else {
        name
    };
    (!exercises.is_empty()).then_some(SuggestedPlan { name, exercises })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn plan_is_split_from_the_text() {
        let (text, plan) = split_plan(
            "Do bench today.\n<plan>{\"exercises\":[{\"exercise_id\":\"bench-press\",\"sets\":4,\"reps\":8,\"weight\":135,\"unit\":\"lb\"}]}</plan>",
        );
        assert_eq!(text, "Do bench today.");
        assert_eq!(plan.unwrap().exercises[0].exercise_id, "bench-press");
        let (text, plan) = split_plan("Rest today.");
        assert_eq!(text, "Rest today.");
        assert!(plan.is_none());
        let (_, plan) = split_plan("x <plan>not json</plan>");
        assert!(plan.is_none());
    }

    #[test]
    fn plan_keeps_library_ids_and_fills_blanks() {
        let (_, plan) = split_plan(
            "<plan>{\"exercises\":[{\"exercise_id\":\"a\",\"sets\":3,\"reps\":10},{\"exercise_id\":\"made-up\",\"sets\":3,\"reps\":10},{\"exercise_id\":\"a\",\"sets\":3,\"reps\":10,\"unit\":\"stone\"},{\"exercise_id\":\"a\",\"sets\":30,\"reps\":10}]}</plan>",
        );
        let tidy = tidy_plan(plan.unwrap(), &["a".to_string()], "kg").unwrap();
        assert_eq!(tidy.name, "Your next workout");
        assert_eq!(tidy.exercises.len(), 1);
        assert_eq!(tidy.exercises[0].weight, Some(0.0));
        assert_eq!(tidy.exercises[0].unit.as_deref(), Some("kg"));
        let none = SuggestedPlan {
            name: "x".into(),
            exercises: vec![],
        };
        assert!(tidy_plan(none, &[], "lb").is_none());
    }

    #[test]
    fn message_length_is_1_to_2000_characters() {
        assert!(!message_length_ok("   "));
        assert!(message_length_ok("hi"));
        assert!(message_length_ok(&"é".repeat(2000)));
        assert!(!message_length_ok(&"a".repeat(2001)));
    }

    #[test]
    fn one_line_strips_breaks_and_quotes() {
        assert_eq!(one_line("Push \"day\"\n\tA", 100), "Push 'day' A");
        assert_eq!(one_line("abcdef", 3), "abc");
    }

    fn trained(group: &str, at: OffsetDateTime) -> (String, OffsetDateTime) {
        (group.to_string(), at)
    }

    const NOW: OffsetDateTime = time::macros::datetime!(2026-12-11 18:00 UTC);

    #[test]
    fn a_group_trained_less_than_48_hours_ago_rests() {
        let last = [
            trained("Chest", NOW - Duration::hours(1)),
            trained("Legs", NOW - Duration::hours(47) - Duration::minutes(59)),
            trained("Back", NOW - Duration::hours(72)),
        ];
        assert_eq!(resting_groups(&last, NOW), vec!["Chest", "Legs"]);
    }

    #[test]
    fn at_exactly_48_hours_a_group_is_free_again() {
        assert!(resting_groups(&[trained("Arms", NOW - Duration::hours(48))], NOW).is_empty());
        assert_eq!(
            resting_groups(
                &[trained(
                    "Arms",
                    NOW - Duration::hours(48) + Duration::seconds(1)
                )],
                NOW
            ),
            vec!["Arms"]
        );
        assert!(resting_groups(
            &[trained(
                "Arms",
                NOW - Duration::hours(48) - Duration::seconds(1)
            )],
            NOW
        )
        .is_empty());
    }

    #[test]
    fn resting_groups_come_once_in_app_order() {
        let last = [
            trained("Core", NOW - Duration::hours(2)),
            trained("Chest", NOW - Duration::hours(30)),
            trained("Core", NOW - Duration::hours(40)),
            trained("Shoulders", NOW - Duration::hours(10)),
        ];
        assert_eq!(
            resting_groups(&last, NOW),
            vec!["Chest", "Shoulders", "Core"]
        );
    }

    #[test]
    fn cardio_stretching_and_unknown_groups_never_rest() {
        let last = [
            trained("Cardio", NOW - Duration::hours(1)),
            trained("Stretching", NOW - Duration::hours(1)),
            trained("Pecs", NOW - Duration::hours(1)),
        ];
        assert!(resting_groups(&last, NOW).is_empty());
    }

    #[test]
    fn a_set_stamped_after_now_counts_as_just_trained() {
        assert_eq!(
            resting_groups(&[trained("Glutes", NOW + Duration::hours(3))], NOW),
            vec!["Glutes"]
        );
    }

    #[test]
    fn the_prompt_names_the_resting_groups() {
        assert_eq!(
            rest_rule_line(&["Chest".into(), "Arms".into()]),
            "Muscle groups trained in the last 48 hours: Chest, Arms. They are resting: do not suggest exercises for them."
        );
        assert_eq!(
            rest_rule_line(&[]),
            "Muscle groups trained in the last 48 hours: none."
        );
        assert!(SYSTEM.contains("trained in the last 48 hours"));
    }

    #[test]
    fn a_suggested_exercise_of_a_resting_group_is_dropped() {
        let (_, plan) = split_plan(
            "Legs today.\n<plan>{\"name\":\"Legs\",\"exercises\":[{\"exercise_id\":\"barbell-bench-press\",\"sets\":4,\"reps\":8},{\"exercise_id\":\"barbell-full-squat\",\"sets\":4,\"reps\":8},{\"exercise_id\":\"push-up\",\"sets\":3,\"reps\":15}]}</plan>",
        );
        let known = vec![
            ("barbell-bench-press".to_string(), "Chest".to_string()),
            ("barbell-full-squat".to_string(), "Legs".to_string()),
            ("push-up".to_string(), "Chest".to_string()),
        ];
        let allowed = allowed_ids(known, &["Chest".to_string()]);
        assert_eq!(allowed, vec!["barbell-full-squat"]);
        let kept = tidy_plan(plan.unwrap(), &allowed, "lb").unwrap();
        let ids: Vec<&str> = kept
            .exercises
            .iter()
            .map(|e| e.exercise_id.as_str())
            .collect();
        assert_eq!(ids, vec!["barbell-full-squat"]);
        assert_eq!(kept.name, "Legs");
    }

    #[test]
    fn a_plan_of_only_resting_groups_is_no_plan() {
        let (_, plan) = split_plan(
            "<plan>{\"exercises\":[{\"exercise_id\":\"barbell-bench-press\",\"sets\":4,\"reps\":8}]}</plan>",
        );
        let allowed = allowed_ids(
            vec![("barbell-bench-press".to_string(), "Chest".to_string())],
            &["Chest".to_string(), "Back".to_string()],
        );
        assert!(allowed.is_empty());
        assert!(tidy_plan(plan.unwrap(), &allowed, "lb").is_none());
    }

    #[test]
    fn with_nothing_resting_every_library_exercise_stays() {
        let known = vec![
            ("a".to_string(), "Chest".to_string()),
            ("b".to_string(), "Legs".to_string()),
        ];
        assert_eq!(allowed_ids(known, &[]), vec!["a", "b"]);
    }

    #[test]
    fn turns_from_one_side_are_joined() {
        let mut m = vec![Message::user("a")];
        push_turn(&mut m, Message::user("b"));
        push_turn(&mut m, Message::assistant("c"));
        assert_eq!(m.len(), 2);
        assert_eq!(m[0].content, "a\n\nb");
    }
}
