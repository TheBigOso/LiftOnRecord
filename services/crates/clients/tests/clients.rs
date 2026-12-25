//! Client tests against wiremock with recorded answers. No real network calls, no real keys.

use std::time::Duration;

use gymbro_clients::b64;
use gymbro_clients::claude::{ClaudeClient, Message, ModelConfig};
use gymbro_clients::expo_push::{ExpoPushClient, PushMessage};
use gymbro_clients::github::{GitHubClient, NewTicket};
use gymbro_clients::resend::{Email, ResendClient};
use gymbro_clients::revenuecat::{BillingPeriod, Event, EventType, WebhookAuth};
use gymbro_clients::ClientError;
use serde_json::json;
use wiremock::matchers::{body_partial_json, header, method, path, query_param};
use wiremock::{Mock, MockServer, Request, ResponseTemplate};

fn fixture(name: &str) -> String {
    std::fs::read_to_string(format!(
        "{}/tests/fixtures/{name}",
        env!("CARGO_MANIFEST_DIR")
    ))
    .unwrap()
}

fn json_fixture(name: &str) -> serde_json::Value {
    serde_json::from_str(&fixture(name)).unwrap()
}

fn claude(server: &MockServer) -> ClaudeClient {
    ClaudeClient::new(server.uri(), "test-key", ModelConfig::default())
        .with_retry_waits(vec![Duration::ZERO; 2])
}

#[tokio::test]
async fn claude_sends_the_configured_model_and_reads_tokens_and_cost() {
    let server = MockServer::start().await;
    Mock::given(method("POST"))
        .and(path("/v1/messages"))
        .and(header("x-api-key", "test-key"))
        .and(header("anthropic-version", "2023-06-01"))
        .and(body_partial_json(
            json!({"model": "claude-sonnet-5-5", "max_tokens": 500, "system": "be brief"}),
        ))
        .respond_with(
            ResponseTemplate::new(200).set_body_json(json_fixture("claude_coach_reply.json")),
        )
        .expect(1)
        .mount(&server)
        .await;
    let reply = claude(&server)
        .send("be brief", &[Message::user("What today?")], 500)
        .await
        .unwrap();
    assert!(reply.text.starts_with("You hit 8 x 135"));
    assert_eq!((reply.input_tokens, reply.output_tokens), (3000, 300));
    assert_eq!(reply.cost_microusd, 9000); // 0.9 cents
    assert_eq!(reply.model, "claude-sonnet-5-5");
}

#[tokio::test]
async fn claude_model_id_comes_from_config() {
    let server = MockServer::start().await;
    Mock::given(body_partial_json(json!({"model": "claude-opus-5-5"})))
        .respond_with(
            ResponseTemplate::new(200).set_body_json(json_fixture("claude_coach_reply.json")),
        )
        .expect(1)
        .mount(&server)
        .await;
    let config = ModelConfig {
        model: "claude-opus-5-5".into(),
        price_in_cents_per_mtok: 400,
        price_out_cents_per_mtok: 2000,
    };
    let reply = ClaudeClient::new(server.uri(), "k", config)
        .send("s", &[Message::user("hi")], 10)
        .await
        .unwrap();
    assert_eq!(reply.cost_microusd, 18000);
}

#[tokio::test]
async fn claude_retries_overloaded_then_succeeds() {
    let server = MockServer::start().await;
    Mock::given(method("POST"))
        .respond_with(
            ResponseTemplate::new(529).set_body_json(json_fixture("claude_overloaded.json")),
        )
        .up_to_n_times(1)
        .mount(&server)
        .await;
    Mock::given(method("POST"))
        .respond_with(
            ResponseTemplate::new(200).set_body_json(json_fixture("claude_coach_reply.json")),
        )
        .mount(&server)
        .await;
    assert!(claude(&server)
        .send("s", &[Message::user("hi")], 10)
        .await
        .is_ok());
}

#[tokio::test]
async fn claude_gives_up_after_the_retries_and_reports_bad_requests() {
    let server = MockServer::start().await;
    Mock::given(method("POST"))
        .respond_with(
            ResponseTemplate::new(529).set_body_json(json_fixture("claude_overloaded.json")),
        )
        .expect(3)
        .mount(&server)
        .await;
    let err = claude(&server)
        .send("s", &[Message::user("hi")], 10)
        .await
        .unwrap_err();
    assert!(matches!(err, ClientError::Status { status: 529, .. }));

    let server = MockServer::start().await;
    Mock::given(method("POST"))
        .respond_with(
            ResponseTemplate::new(400).set_body_json(json_fixture("claude_bad_request.json")),
        )
        .expect(1)
        .mount(&server)
        .await;
    let err = claude(&server)
        .send("s", &[Message::user("hi")], 10)
        .await
        .unwrap_err();
    match err {
        ClientError::Status { status, body, .. } => {
            assert_eq!(status, 400);
            assert!(body.contains("invalid_request_error"));
            assert!(!body.contains("test-key"));
        }
        other => panic!("{other:?}"),
    }
}

#[tokio::test]
async fn claude_ticket_draft_is_read_from_json() {
    let server = MockServer::start().await;
    Mock::given(method("POST"))
        .respond_with(
            ResponseTemplate::new(200).set_body_json(json_fixture("claude_ticket_draft.json")),
        )
        .mount(&server)
        .await;
    let (draft, reply) = claude(&server)
        .draft_ticket(&[Message::user(
            "The rest timer is still going after I tap Finish.",
        )])
        .await
        .unwrap();
    assert_eq!(draft.kind, "Bug");
    assert_eq!(draft.title, "Rest timer keeps running after Finish");
    assert_eq!(reply.input_tokens, 410);
}

#[test]
fn keys_are_never_in_debug_output() {
    let c = ClaudeClient::new("http://x", "sk-secret-value", ModelConfig::default());
    let g = GitHubClient::new("http://x", "ghp_secret", "o/r");
    let r = ResendClient::new("http://x", "re_secret", "a@b.c");
    let text = format!("{c:?} {g:?} {r:?}");
    assert!(!text.contains("secret"), "{text}");
}

#[test]
fn missing_keys_are_reported_by_name() {
    // A name nobody sets, so the test does not touch real settings.
    let err = gymbro_clients::env::required("GYMBRO_TEST_NEVER_SET").unwrap_err();
    assert!(matches!(
        err,
        ClientError::MissingEnv("GYMBRO_TEST_NEVER_SET")
    ));
}

fn ticket() -> NewTicket {
    NewTicket {
        title: "Rest timer keeps running after Finish".into(),
        kind: "Bug".into(),
        what_ryan_said: "The rest timer is still going after I tap Finish.".into(),
        how_to_build: "Stop it on Finish.".into(),
        how_it_is_tested: "Finish 10 times.".into(),
        screen: Some("5 Workout".into()),
        sent_by: "TheBigOso#7777".into(),
    }
}

fn contents(text: &str, sha: &str) -> serde_json::Value {
    // GitHub wraps base64 at 60 characters with line breaks.
    let encoded = b64::encode(text.as_bytes());
    let wrapped: Vec<String> = encoded
        .as_bytes()
        .chunks(60)
        .map(|c| String::from_utf8(c.to_vec()).unwrap())
        .collect();
    json!({"type": "file", "encoding": "base64", "sha": sha, "content": wrapped.join("\n")})
}

#[tokio::test]
async fn github_ticket_gets_the_next_number_in_the_file_and_the_issue() {
    let server = MockServer::start().await;
    Mock::given(method("GET"))
        .and(path("/repos/OWNER/REPO/contents/frontend-tickets.md"))
        .and(query_param("ref", "main"))
        .and(header("authorization", "Bearer ghp_test"))
        .and(header("x-github-api-version", "2022-11-28"))
        .respond_with(ResponseTemplate::new(200).set_body_json(contents(
            "# Tickets\n### GYM-207: x\n- GYM-43.3 y\n",
            "sha1",
        )))
        .mount(&server)
        .await;
    Mock::given(method("PUT"))
        .and(path("/repos/OWNER/REPO/contents/frontend-tickets.md"))
        .and(body_partial_json(json!({"sha": "sha1", "branch": "main"})))
        .respond_with(ResponseTemplate::new(200).set_body_json(json!({"content": {"sha": "sha2"}})))
        .expect(1)
        .mount(&server)
        .await;
    Mock::given(method("POST"))
        .and(path("/repos/OWNER/REPO/issues"))
        .and(body_partial_json(json!({"title": "GYM-208: Rest timer keeps running after Finish", "labels": ["bug", "developer-panel"]})))
        .respond_with(ResponseTemplate::new(201).set_body_json(json_fixture("github_issue_created.json")))
        .expect(1)
        .mount(&server)
        .await;
    let client = GitHubClient::new(server.uri(), "ghp_test", "OWNER/REPO");
    let created = client.create_ticket(&ticket()).await.unwrap();
    assert_eq!(created.key, "GYM-208");
    assert_eq!(created.issue.number, 900);

    // The file written holds the old text plus the new entry with the same number.
    let put = server
        .received_requests()
        .await
        .unwrap()
        .into_iter()
        .find(|r| r.method.as_str() == "PUT")
        .unwrap();
    let body: serde_json::Value = serde_json::from_slice(&put.body).unwrap();
    let written =
        String::from_utf8(b64::decode(body["content"].as_str().unwrap()).unwrap()).unwrap();
    assert!(written.starts_with("# Tickets\n### GYM-207: x\n"));
    assert!(written.contains("### GYM-208: Rest timer keeps running after Finish"));
    assert!(written.contains("**Screen:** 5 Workout"));
    assert!(written.contains("**How it is tested**"));
}

#[tokio::test]
async fn github_ticket_retries_with_the_next_number_when_someone_wrote_first() {
    let server = MockServer::start().await;
    Mock::given(method("GET"))
        .respond_with(
            ResponseTemplate::new(200).set_body_json(contents("### GYM-207: x\n", "sha1")),
        )
        .up_to_n_times(1)
        .mount(&server)
        .await;
    Mock::given(method("GET"))
        .respond_with(
            ResponseTemplate::new(200)
                .set_body_json(contents("### GYM-207: x\n### GYM-208: other\n", "sha2")),
        )
        .mount(&server)
        .await;
    Mock::given(method("PUT"))
        .and(body_partial_json(json!({"sha": "sha1"})))
        .respond_with(
            ResponseTemplate::new(409).set_body_json(json!({"message": "sha does not match"})),
        )
        .expect(1)
        .mount(&server)
        .await;
    Mock::given(method("PUT"))
        .and(body_partial_json(json!({"sha": "sha2"})))
        .respond_with(ResponseTemplate::new(200).set_body_json(json!({})))
        .expect(1)
        .mount(&server)
        .await;
    Mock::given(method("POST"))
        .and(body_partial_json(
            json!({"title": "GYM-209: Rest timer keeps running after Finish"}),
        ))
        .respond_with(
            ResponseTemplate::new(201).set_body_json(json_fixture("github_issue_created.json")),
        )
        .expect(1)
        .mount(&server)
        .await;
    let created = GitHubClient::new(server.uri(), "t", "OWNER/REPO")
        .create_ticket(&ticket())
        .await
        .unwrap();
    assert_eq!(created.number, 209);
}

#[tokio::test]
async fn github_recent_issues_and_errors() {
    let server = MockServer::start().await;
    Mock::given(method("GET"))
        .and(path("/repos/OWNER/REPO/issues"))
        .and(query_param("labels", "developer-panel"))
        .and(query_param("state", "all"))
        .and(query_param("per_page", "20"))
        .respond_with(
            ResponseTemplate::new(200).set_body_json(json_fixture("github_issues_list.json")),
        )
        .mount(&server)
        .await;
    let client = GitHubClient::new(server.uri(), "t", "OWNER/REPO");
    let issues = client.recent_issues("developer-panel", 20).await.unwrap();
    assert_eq!(issues.len(), 2);
    assert_eq!(issues[1].state, "closed");

    let server = MockServer::start().await;
    Mock::given(method("POST"))
        .respond_with(
            ResponseTemplate::new(401).set_body_json(json!({"message": "Bad credentials"})),
        )
        .mount(&server)
        .await;
    let err = GitHubClient::new(server.uri(), "t", "OWNER/REPO")
        .create_issue("a", "b", &[])
        .await
        .unwrap_err();
    assert!(matches!(err, ClientError::Status { status: 401, .. }));
}

fn email() -> Email {
    Email {
        to: vec!["lifter@example.com".into()],
        subject: "Your Pro ends on 14 January 2027".into(),
        html: "<p>x</p>".into(),
        text: "x".into(),
    }
}

#[tokio::test]
async fn resend_sends_with_key_sender_and_idempotency_key() {
    let server = MockServer::start().await;
    Mock::given(method("POST"))
        .and(path("/emails"))
        .and(header("authorization", "Bearer re_test"))
        .and(header("idempotency-key", "pro-end-1"))
        .and(body_partial_json(json!({"from": "Lift On Record <hello@example.com>", "to": ["lifter@example.com"], "subject": "Your Pro ends on 14 January 2027"})))
        .respond_with(ResponseTemplate::new(200).set_body_json(json_fixture("resend_sent.json")))
        .expect(1)
        .mount(&server)
        .await;
    let client = ResendClient::new(
        server.uri(),
        "re_test",
        "Lift On Record <hello@example.com>",
    );
    assert_eq!(
        client.send(&email(), Some("pro-end-1")).await.unwrap(),
        "49a3999c-0ce1-4ea6-ab68-afcd6dc2e794"
    );
}

#[tokio::test]
async fn resend_errors_are_reported() {
    let server = MockServer::start().await;
    Mock::given(method("POST"))
        .respond_with(ResponseTemplate::new(422).set_body_json(json_fixture("resend_invalid.json")))
        .mount(&server)
        .await;
    let err = ResendClient::new(server.uri(), "k", "a@b.c")
        .send(&email(), None)
        .await
        .unwrap_err();
    assert!(matches!(err, ClientError::Status { status: 422, .. }));
}

#[tokio::test]
async fn expo_push_reads_tickets_and_dead_tokens() {
    let server = MockServer::start().await;
    Mock::given(method("POST"))
        .and(path("/--/api/v2/push/send"))
        .respond_with(ResponseTemplate::new(200).set_body_json(json_fixture("expo_tickets.json")))
        .expect(1)
        .mount(&server)
        .await;
    let client = ExpoPushClient::new(server.uri(), None);
    let message = |to: &str| PushMessage {
        to: to.into(),
        title: "t".into(),
        body: "b".into(),
        data: json!({}),
    };
    let tickets = client
        .send(&[
            message("ExponentPushToken[ok]"),
            message("ExponentPushToken[dead]"),
        ])
        .await
        .unwrap();
    assert!(tickets[0].is_ok() && !tickets[0].device_not_registered());
    assert!(!tickets[1].is_ok() && tickets[1].device_not_registered());
    assert!(client.send(&[]).await.unwrap().is_empty());
    let sent: Vec<Request> = server.received_requests().await.unwrap();
    assert_eq!(sent.len(), 1);
}

pub fn revenuecat_body(
    name: &str,
    user: &str,
    purchased_ms: i64,
    expires_ms: i64,
    event_ms: i64,
    id: &str,
) -> Vec<u8> {
    fixture(&format!("revenuecat/{name}.json"))
        .replace("{{USER}}", user)
        .replace("{{EVENT_ID}}", id)
        .replace("{{PURCHASED_MS}}", &purchased_ms.to_string())
        .replace("{{EXPIRES_MS}}", &expires_ms.to_string())
        .replace("{{EVENT_MS}}", &event_ms.to_string())
        .into_bytes()
}

#[test]
fn revenuecat_events_parse() {
    let user = "6f1c9a52-3b1e-4d7a-9c55-2a8f0e7d1b44";
    let body = revenuecat_body(
        "initial_purchase",
        user,
        1_767_225_600_000,
        1_769_904_000_000,
        1_767_225_601_000,
        "evt-1",
    );
    let event = Event::parse(&body).unwrap();
    assert_eq!(event.kind, EventType::InitialPurchase);
    assert_eq!(event.user_id.unwrap().to_string(), user);
    assert_eq!(event.billing_period, Some(BillingPeriod::Monthly));
    assert_eq!(event.store.as_deref(), Some("APP_STORE"));
    assert_eq!(event.purchased_at.unwrap().unix_timestamp(), 1_767_225_600);
    assert!(!event.sandbox);
    assert!(event.is_pro("pro"));
    assert!(!event.is_pro("other"));

    for (name, kind) in [
        ("renewal", EventType::Renewal),
        ("cancellation", EventType::Cancellation),
        ("uncancellation", EventType::Uncancellation),
        ("billing_issue", EventType::BillingIssue),
        ("expiration", EventType::Expiration),
        ("test", EventType::Test),
    ] {
        let e = Event::parse(&revenuecat_body(name, user, 1, 2, 3, "e")).unwrap();
        assert_eq!(e.kind, kind, "{name}");
    }
    let refund = Event::parse(&revenuecat_body("refund", user, 1, 2, 3, "e")).unwrap();
    assert_eq!(refund.cancel_reason.as_deref(), Some("CUSTOMER_SUPPORT"));
    assert_eq!(refund.billing_period, Some(BillingPeriod::Yearly));
    assert!(
        Event::parse(&revenuecat_body("test", user, 1, 2, 3, "e"))
            .unwrap()
            .sandbox
    );

    // An anonymous id only: no user.
    let anon = revenuecat_body("renewal", "$RCAnonymousID:abc", 1, 2, 3, "e");
    assert_eq!(Event::parse(&anon).unwrap().user_id, None);
    // Unknown kinds are kept as text.
    let other = String::from_utf8(revenuecat_body("renewal", user, 1, 2, 3, "e"))
        .unwrap()
        .replace("\"RENEWAL\"", "\"INVOICE_ISSUANCE\"");
    assert_eq!(
        Event::parse(other.as_bytes()).unwrap().kind,
        EventType::Other("INVOICE_ISSUANCE".into())
    );
    assert!(Event::parse(b"not json").is_err());
    assert!(Event::parse(b"{\"event\": {}}").is_err());
}

#[test]
fn revenuecat_header_check() {
    let auth = WebhookAuth::new("rc-webhook-0123456789abcdef0123456789").unwrap();
    assert!(auth.verify(Some("rc-webhook-0123456789abcdef0123456789")));
    assert!(!auth.verify(Some("rc-webhook-0123456789abcdef012345678X")));
    assert!(!auth.verify(None));
}
