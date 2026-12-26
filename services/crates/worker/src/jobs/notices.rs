//! Pro end notices (GYM-200): one email and one phone notification 30, 14 and 3 days before a
//! cancelled Pro ends.
//!
//! - Only for plans that will not renew. Turning renewal back on stops them (the plan row changes).
//! - A point is sent only if it was still ahead when the person cancelled (cancel time: the latest
//!   CANCELLATION in billing_events, else the plan row's updated_at). Cancelled with 20 days left gets
//!   the 14 and 3 day messages only; with less than 3 days left, none.
//! - Only the current point is sent: after downtime the worker never sends an old point late.
//! - Each (person, period end, point, channel) is claimed in pro_end_notices before sending, so a
//!   restart or a second worker never sends twice. A failed send gives the claim back for a retry.
//! - Email always goes (when an email sender is set up). The phone notification follows
//!   notification_prefs (push_enabled and pro_ending). Dead push tokens are removed.

use gymbro_clients::expo_push::{ExpoPushClient, PushMessage};
use gymbro_clients::resend::{escape_html, Email, ResendClient};
use serde_json::json;
use sqlx::PgPool;
use time::{Duration, OffsetDateTime};
use uuid::Uuid;

use super::JobError;

pub const POINTS: [i64; 3] = [3, 14, 30];

#[derive(Debug, Clone, Default)]
pub struct Senders {
    pub email: Option<ResendClient>,
    pub push: Option<ExpoPushClient>,
    /// Where Keep Pro goes for a plan bought on the web (`KEEP_PRO_WEB_URL`).
    pub keep_pro_web_url: Option<String>,
}

impl Senders {
    pub fn from_env() -> Self {
        Self {
            email: ResendClient::from_env().ok(),
            push: Some(ExpoPushClient::from_env()),
            keep_pro_web_url: std::env::var("KEEP_PRO_WEB_URL")
                .ok()
                .filter(|s| !s.trim().is_empty()),
        }
    }
}

#[derive(Debug, Default, Clone, PartialEq, Eq)]
pub struct NoticeReport {
    pub emails: u64,
    pub pushes: u64,
    pub failed: u64,
}

/// The point due now, if any: the smallest point whose time has come, and only if it was still ahead
/// when the person cancelled.
pub fn due_point(
    now: OffsetDateTime,
    ends_at: OffsetDateTime,
    cancelled_at: OffsetDateTime,
) -> Option<i64> {
    if now >= ends_at {
        return None;
    }
    let point = POINTS
        .into_iter()
        .find(|&p| now >= ends_at - Duration::days(p))?;
    (cancelled_at < ends_at - Duration::days(point)).then_some(point)
}

pub fn keep_pro_link(store: Option<&str>, web: Option<&str>) -> Option<String> {
    match store {
        Some("app_store") => Some("https://apps.apple.com/account/subscriptions".into()),
        Some("play_store") => Some("https://play.google.com/store/account/subscriptions".into()),
        _ => web.map(str::to_string),
    }
}

#[derive(sqlx::FromRow)]
struct Candidate {
    user_id: Uuid,
    ends_at: OffsetDateTime,
    store: Option<String>,
    email: Option<String>,
    ends_on: String,
    cancelled_at: OffsetDateTime,
    push_ok: bool,
}

pub async fn run(pool: &PgPool, senders: &Senders) -> Result<NoticeReport, JobError> {
    run_at(pool, senders, OffsetDateTime::now_utc()).await
}

pub async fn run_at(
    pool: &PgPool,
    senders: &Senders,
    now: OffsetDateTime,
) -> Result<NoticeReport, JobError> {
    let candidates: Vec<Candidate> = sqlx::query_as(
        "select e.user_id, e.ends_at, e.store, u.email,
                to_char(e.ends_at at time zone coalesce(p.time_zone, 'UTC'), 'FMDD FMMonth YYYY') as ends_on,
                coalesce((select max(b.received_at) from public.billing_events b
                           where b.user_id = e.user_id and b.kind = 'CANCELLATION'), e.updated_at) as cancelled_at,
                coalesce(np.push_enabled and np.pro_ending, true) as push_ok
           from public.entitlements e
           join public.profiles p on p.id = e.user_id
           left join auth.users u on u.id = e.user_id
           left join public.notification_prefs np on np.user_id = e.user_id
          where e.plan = 'pro' and not e.will_renew and e.ends_at is not null
            and e.ends_at > $1 and e.ends_at <= $1 + interval '30 days'",
    )
    .bind(now)
    .fetch_all(pool)
    .await?;

    let mut report = NoticeReport::default();
    for c in candidates {
        let Some(point) = due_point(now, c.ends_at, c.cancelled_at) else {
            continue;
        };
        let link = keep_pro_link(c.store.as_deref(), senders.keep_pro_web_url.as_deref());
        if let (Some(client), Some(address)) = (&senders.email, c.email.as_deref()) {
            if claim(pool, &c, point, "email").await? {
                let key = format!(
                    "pro-end-{}-{}-{}",
                    c.user_id,
                    c.ends_at.unix_timestamp(),
                    point
                );
                match client
                    .send(
                        &email_for(address, &c.ends_on, point, link.as_deref()),
                        Some(&key),
                    )
                    .await
                {
                    Ok(_) => report.emails += 1,
                    Err(e) => {
                        tracing::warn!(user = %c.user_id, error = %e, "pro end email failed");
                        unclaim(pool, &c, point, "email").await?;
                        report.failed += 1;
                    }
                }
            }
        }
        if let (Some(client), true) = (&senders.push, c.push_ok) {
            let tokens: Vec<String> = sqlx::query_scalar(
                "select token from public.push_tokens where user_id = $1 order by token",
            )
            .bind(c.user_id)
            .fetch_all(pool)
            .await?;
            if tokens.is_empty() || !claim(pool, &c, point, "push").await? {
                continue;
            }
            let messages: Vec<PushMessage> = tokens
                .iter()
                .map(|t| push_for(t, &c.ends_on, point, link.as_deref()))
                .collect();
            match client.send(&messages).await {
                Ok(tickets) => {
                    for (token, ticket) in tokens.iter().zip(&tickets) {
                        if ticket.device_not_registered() {
                            sqlx::query("delete from public.push_tokens where token = $1")
                                .bind(token)
                                .execute(pool)
                                .await?;
                        }
                    }
                    if tickets.iter().any(|t| t.is_ok()) {
                        report.pushes += 1;
                    } else {
                        unclaim(pool, &c, point, "push").await?;
                        report.failed += 1;
                    }
                }
                Err(e) => {
                    tracing::warn!(user = %c.user_id, error = %e, "pro end push failed");
                    unclaim(pool, &c, point, "push").await?;
                    report.failed += 1;
                }
            }
        }
    }
    Ok(report)
}

async fn claim(
    pool: &PgPool,
    c: &Candidate,
    point: i64,
    channel: &str,
) -> Result<bool, sqlx::Error> {
    let claimed: Option<i16> = sqlx::query_scalar(
        "insert into public.pro_end_notices (user_id, period_ends_at, days_before, channel)
         values ($1, $2, $3, $4) on conflict do nothing returning days_before",
    )
    .bind(c.user_id)
    .bind(c.ends_at)
    .bind(point as i16)
    .bind(channel)
    .fetch_optional(pool)
    .await?;
    Ok(claimed.is_some())
}

async fn unclaim(
    pool: &PgPool,
    c: &Candidate,
    point: i64,
    channel: &str,
) -> Result<(), sqlx::Error> {
    sqlx::query(
        "delete from public.pro_end_notices where user_id = $1 and period_ends_at = $2 and days_before = $3 and channel = $4",
    )
    .bind(c.user_id)
    .bind(c.ends_at)
    .bind(point as i16)
    .bind(channel)
    .execute(pool)
    .await?;
    Ok(())
}

fn days_words(point: i64) -> String {
    format!("{point} days")
}

pub fn email_for(to: &str, ends_on: &str, point: i64, link: Option<&str>) -> Email {
    let line = format!(
        "Your Lift On Record Pro ends on {ends_on}, in {}.",
        days_words(point)
    );
    let keep = "Keep Pro by turning renewal back on where you bought it.";
    let (html_link, text_link) = match link {
        Some(url) => (
            format!("<p><a href=\"{0}\">Keep Pro</a></p>", escape_html(url)),
            format!("Keep Pro: {url}"),
        ),
        None => (
            String::new(),
            "Open Lift On Record and tap Keep Pro.".to_string(),
        ),
    };
    Email {
        to: vec![to.to_string()],
        subject: format!("Your Pro ends on {ends_on}"),
        html: format!(
            "<p>{}</p><p>{}</p>{html_link}",
            escape_html(&line),
            escape_html(keep)
        ),
        text: format!("{line}\n{keep}\n{text_link}\n"),
    }
}

pub fn push_for(token: &str, ends_on: &str, point: i64, link: Option<&str>) -> PushMessage {
    PushMessage {
        to: token.to_string(),
        title: "Your Pro is ending".into(),
        body: format!(
            "Pro ends on {ends_on}, in {}. Tap to keep Pro.",
            days_words(point)
        ),
        data: json!({ "kind": "pro_ending", "days_before": point, "keep_pro_url": link }),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn at(days: i64) -> OffsetDateTime {
        OffsetDateTime::UNIX_EPOCH + Duration::days(1000) + Duration::days(days)
    }

    #[test]
    fn points_follow_the_ticket() {
        let ends = at(100);
        // Cancelled long before: each window gives its own point.
        assert_eq!(due_point(at(69), ends, at(0)), None);
        assert_eq!(due_point(at(70), ends, at(0)), Some(30));
        assert_eq!(due_point(at(86), ends, at(0)), Some(14));
        assert_eq!(due_point(at(97), ends, at(0)), Some(3));
        assert_eq!(due_point(at(100), ends, at(0)), None);
        // Cancelled with 20 days left: no 30 day message, 14 and 3 later.
        assert_eq!(due_point(at(80), ends, at(80)), None);
        assert_eq!(due_point(at(86), ends, at(80)), Some(14));
        // Cancelled with 2 days left: nothing.
        assert_eq!(due_point(at(98), ends, at(98)), None);
    }
}
