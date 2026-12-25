//! Claude Messages API client, used by the AI coach (GYM-19.1) and the developer panel ticket draft
//! (GYM-43.3).
//!
//! The coach uses the bigger Claude model for everything (Ryan, 2026-12-08). The model id and its
//! list price live in config (`COACH_MODEL`, `COACH_PRICE_IN_CENTS_PER_MTOK`,
//! `COACH_PRICE_OUT_CENTS_PER_MTOK`), so a model change needs no code change. The key is
//! `ANTHROPIC_API_KEY`, read from the environment only.

use serde::{Deserialize, Serialize};
use std::time::Duration;

use crate::error::check_status;
use crate::{env, http_client, ClientError};

const SERVICE: &str = "Claude";

/// Default model id: Claude Sonnet 5.5, the newest Sonnet, listed at 2 dollars per million tokens in
/// and 10 out on 2026-12-08 (the price the plan used for Sonnet 5). Change with `COACH_MODEL`.
pub const DEFAULT_MODEL: &str = "claude-sonnet-5-5";
/// List price in cents per million input tokens for the default model.
pub const DEFAULT_PRICE_IN_CENTS_PER_MTOK: i64 = 200;
/// List price in cents per million output tokens for the default model.
pub const DEFAULT_PRICE_OUT_CENTS_PER_MTOK: i64 = 1000;
pub const DEFAULT_BASE_URL: &str = "https://api.anthropic.com";
const API_VERSION: &str = "2023-06-01";

/// Model id and price, from config.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct ModelConfig {
    pub model: String,
    pub price_in_cents_per_mtok: i64,
    pub price_out_cents_per_mtok: i64,
}

impl Default for ModelConfig {
    fn default() -> Self {
        Self {
            model: DEFAULT_MODEL.into(),
            price_in_cents_per_mtok: DEFAULT_PRICE_IN_CENTS_PER_MTOK,
            price_out_cents_per_mtok: DEFAULT_PRICE_OUT_CENTS_PER_MTOK,
        }
    }
}

impl ModelConfig {
    pub fn from_env() -> Result<Self, ClientError> {
        Ok(Self {
            model: env::or_default("COACH_MODEL", DEFAULT_MODEL),
            price_in_cents_per_mtok: env::number_or(
                "COACH_PRICE_IN_CENTS_PER_MTOK",
                DEFAULT_PRICE_IN_CENTS_PER_MTOK,
            )?,
            price_out_cents_per_mtok: env::number_or(
                "COACH_PRICE_OUT_CENTS_PER_MTOK",
                DEFAULT_PRICE_OUT_CENTS_PER_MTOK,
            )?,
        })
    }

    /// Cost of one call in millionths of a dollar, rounded up so the stored cost is never low.
    /// 3,000 tokens in and 300 out at 2 and 10 dollars per million is 9,000 (0.9 cents).
    pub fn cost_microusd(&self, input_tokens: i64, output_tokens: i64) -> i64 {
        let hundredths = input_tokens * self.price_in_cents_per_mtok
            + output_tokens * self.price_out_cents_per_mtok;
        (hundredths + 99) / 100
    }
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
pub struct Message {
    pub role: String,
    pub content: String,
}

impl Message {
    pub fn user(text: impl Into<String>) -> Self {
        Self {
            role: "user".into(),
            content: text.into(),
        }
    }
    pub fn assistant(text: impl Into<String>) -> Self {
        Self {
            role: "assistant".into(),
            content: text.into(),
        }
    }
}

#[derive(Serialize)]
struct Request<'a> {
    model: &'a str,
    max_tokens: u32,
    system: &'a str,
    messages: &'a [Message],
}

#[derive(Deserialize)]
struct Response {
    model: String,
    content: Vec<ContentBlock>,
    #[serde(default)]
    stop_reason: Option<String>,
    usage: Usage,
}

#[derive(Deserialize)]
struct ContentBlock {
    #[serde(rename = "type")]
    kind: String,
    #[serde(default)]
    text: Option<String>,
}

#[derive(Deserialize)]
struct Usage {
    input_tokens: i64,
    output_tokens: i64,
    #[serde(default)]
    cache_creation_input_tokens: Option<i64>,
    #[serde(default)]
    cache_read_input_tokens: Option<i64>,
}

/// One reply with its real token counts and cost.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Reply {
    pub text: String,
    pub model: String,
    pub stop_reason: Option<String>,
    pub input_tokens: i64,
    pub output_tokens: i64,
    pub cost_microusd: i64,
}

#[derive(Clone)]
pub struct ClaudeClient {
    http: reqwest::Client,
    base_url: String,
    api_key: String,
    pub config: ModelConfig,
    /// Waits before each retry of a 429, 500, 503 or 529 answer.
    retry_waits: Vec<Duration>,
}

impl std::fmt::Debug for ClaudeClient {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        f.debug_struct("ClaudeClient")
            .field("base_url", &self.base_url)
            .field("config", &self.config)
            .finish_non_exhaustive()
    }
}

impl ClaudeClient {
    pub fn new(
        base_url: impl Into<String>,
        api_key: impl Into<String>,
        config: ModelConfig,
    ) -> Self {
        Self {
            http: http_client(),
            base_url: base_url.into().trim_end_matches('/').to_string(),
            api_key: api_key.into(),
            config,
            retry_waits: vec![Duration::from_secs(1), Duration::from_secs(4)],
        }
    }

    /// `ANTHROPIC_API_KEY` (required), `ANTHROPIC_BASE_URL` (optional) and the model config.
    pub fn from_env() -> Result<Self, ClientError> {
        Ok(Self::new(
            env::or_default("ANTHROPIC_BASE_URL", DEFAULT_BASE_URL),
            env::required("ANTHROPIC_API_KEY")?,
            ModelConfig::from_env()?,
        ))
    }

    /// Sets the waits between retries (tests use zero waits).
    pub fn with_retry_waits(mut self, waits: Vec<Duration>) -> Self {
        self.retry_waits = waits;
        self
    }

    /// Sends one conversation and returns the text reply with tokens and cost.
    pub async fn send(
        &self,
        system: &str,
        messages: &[Message],
        max_tokens: u32,
    ) -> Result<Reply, ClientError> {
        let body = Request {
            model: &self.config.model,
            max_tokens,
            system,
            messages,
        };
        let mut attempt = 0;
        let response = loop {
            let result = self
                .http
                .post(format!("{}/v1/messages", self.base_url))
                .header("x-api-key", &self.api_key)
                .header("anthropic-version", API_VERSION)
                .json(&body)
                .send()
                .await
                .map_err(ClientError::http(SERVICE))?;
            let status = result.status().as_u16();
            let retryable = matches!(status, 429 | 500 | 503 | 529);
            if retryable && attempt < self.retry_waits.len() {
                tokio::time::sleep(self.retry_waits[attempt]).await;
                attempt += 1;
                continue;
            }
            break check_status(SERVICE, result).await?;
        };
        let parsed: Response = response
            .json()
            .await
            .map_err(ClientError::decode(SERVICE))?;
        let text = parsed
            .content
            .iter()
            .filter(|b| b.kind == "text")
            .filter_map(|b| b.text.as_deref())
            .collect::<Vec<_>>()
            .join("");
        // Cache writes and reads are billed as input too; count them so the cost is never low.
        let input_tokens = parsed.usage.input_tokens
            + parsed.usage.cache_creation_input_tokens.unwrap_or(0)
            + parsed.usage.cache_read_input_tokens.unwrap_or(0);
        let output_tokens = parsed.usage.output_tokens;
        Ok(Reply {
            text,
            model: parsed.model,
            stop_reason: parsed.stop_reason,
            input_tokens,
            output_tokens,
            cost_microusd: self.config.cost_microusd(input_tokens, output_tokens),
        })
    }

    /// Developer panel "Talk to Claude" (GYM-43, GYM-43.3): turns a plain-words chat into a ticket
    /// draft. Nothing is created here; the draft waits for Approve (GYM-77.3).
    pub async fn draft_ticket(
        &self,
        chat: &[Message],
    ) -> Result<(TicketDraft, Reply), ClientError> {
        let reply = self.send(TICKET_DRAFT_SYSTEM, chat, 1500).await?;
        let draft = TicketDraft::from_reply(&reply.text).ok_or_else(|| ClientError::Decode {
            service: SERVICE,
            reason: "the ticket draft was not the JSON asked for".into(),
        })?;
        Ok((draft, reply))
    }
}

const TICKET_DRAFT_SYSTEM: &str = "You write tickets for the Lift On Record gym app from the developer's plain words. \
Answer with one JSON object only, no other text: {\"title\": short plain title, \"kind\": \"Bug\" or \"Change\" or \"New idea\", \
\"what_ryan_said\": the request in the developer's own words, \"how_to_build\": plain steps, \"how_it_is_tested\": plain checks}. \
Use plain words, no section symbol, no em or en dashes.";

/// A ticket draft from the developer panel chat.
#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
pub struct TicketDraft {
    pub title: String,
    pub kind: String,
    pub what_ryan_said: String,
    pub how_to_build: String,
    pub how_it_is_tested: String,
}

impl TicketDraft {
    /// Reads the JSON object from a reply, allowing a fenced code block around it.
    pub fn from_reply(text: &str) -> Option<Self> {
        let start = text.find('{')?;
        let end = text.rfind('}')?;
        let draft: TicketDraft = serde_json::from_str(text.get(start..=end)?).ok()?;
        let kinds = ["Bug", "Change", "New idea"];
        (!draft.title.trim().is_empty() && kinds.contains(&draft.kind.as_str())).then_some(draft)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn cost_matches_the_plan_example() {
        let config = ModelConfig::default();
        assert_eq!(config.cost_microusd(3000, 300), 9000);
        assert_eq!(config.cost_microusd(0, 0), 0);
        // One token in at 2 dollars per million is 2 millionths of a dollar.
        assert_eq!(config.cost_microusd(1, 0), 2);
        // Parts of a millionth are rounded up: 1.5 becomes 2.
        let odd = ModelConfig {
            price_in_cents_per_mtok: 150,
            ..ModelConfig::default()
        };
        assert_eq!(odd.cost_microusd(1, 0), 2);
    }

    #[test]
    fn ticket_draft_needs_a_known_kind() {
        let ok = "```json\n{\"title\":\"Fix\",\"kind\":\"Bug\",\"what_ryan_said\":\"a\",\"how_to_build\":\"b\",\"how_it_is_tested\":\"c\"}\n```";
        assert_eq!(TicketDraft::from_reply(ok).unwrap().kind, "Bug");
        let bad = "{\"title\":\"Fix\",\"kind\":\"Epic\",\"what_ryan_said\":\"a\",\"how_to_build\":\"b\",\"how_it_is_tested\":\"c\"}";
        assert!(TicketDraft::from_reply(bad).is_none());
        assert!(TicketDraft::from_reply("no json").is_none());
    }
}
